# Spec: Message Filter Pipeline

**Module:** `czalo_app` — core feature  
**Services:** `NotificationBridgeService`, `AccessibilityBridgeService`, `KeywordFilterService`, `GeminiService`, `GeoMatchService`, `AlertService`, `OfflineQueueService`

---

## Mô tả

Pipeline xử lý mọi tin nhắn Zalo nhận được từ thiết bị. Gồm 4 tầng lọc liên tiếp; tin nhắn phải vượt qua tất cả mới kích hoạt cảnh báo tài xế.

---

## Luồng tổng thể

```mermaid
flowchart TD
    Z1[Zalo notification\nNLS stream] --> MERGE
    Z2[Zalo Accessibility\nService stream] --> MERGE

    MERGE([Merge streams\nNotificationBridgeService]) --> T1

    subgraph T1["Tier 1 — Keyword Pre-filter"]
        KF{KeywordFilterService\n.check\(\)} -->|pass| T3
        KF -->|reject: too_short\nnoise / no_keyword| DROP1[🗑 Drop]
    end

    subgraph T3["Tier 3 — Gemini AI Extraction"]
        G1{Gemini\nconfigured?} -->|No| FB[Fallback extraction]
        G1 -->|Yes| RL{Rate limiter\n≤9 req/min}
        RL -->|throttled| Q[OfflineQueue\nenqueue]
        RL -->|ok| PIR[PiiRedactor.redact]
        PIR --> GEM[Gemini 2.5 Flash\nstructured JSON]
        GEM -->|network error| Q
        GEM -->|null response| DROP2[🗑 Drop]
        GEM -->|extraction| CHK{shouldAlert?\nconfidence > 0.85}
        CHK -->|No| DROP3[🗑 Drop]
        CHK -->|Yes| T4
        FB --> T4
    end

    subgraph T4["Tier 4 — Geo Match"]
        GEO{GeoMatchService\n.isMatch\(\)} -->|no route config| DROP4[🗑 Drop]
        GEO -->|coords available| HAVERSINE[Haversine distance\n≤ 5 km radius]
        GEO -->|no coords| FUZZY[Fuzzy text match\npickup+dropoff in message]
        HAVERSINE -->|no match| DROP5[🗑 Drop]
        HAVERSINE -->|match| ALERT
        FUZZY -->|no match| DROP6[🗑 Drop]
        FUZZY -->|match| ALERT
    end

    ALERT([AlertService.trigger]) --> TTS[TTS speak]
    ALERT --> VIB[Vibration pattern]
    ALERT --> OVL[Overlay popup]
```

---

## Tier 1 — Keyword Pre-filter

**File:** `lib/services/keyword_filter_service.dart`

| Điều kiện reject | Lý do |
|-----------------|-------|
| `text.length < 5` | Quá ngắn |
| text khớp `noisePatterns` | Tin "ok", "đc", "oke" |
| Không có từ nào trong `bookingKeywords` | Không liên quan đặt xe |

**Mục đích:** Loại 90%+ tin nhắn không liên quan mà không cần gọi API.

---

## Tier 3 — Gemini AI Extraction

**File:** `lib/services/gemini_service.dart`

Model: `gemini-2.5-flash` với JSON schema cố định.

**Output schema:**

```json
{
  "is_booking": true,
  "intent": "new | cancel | confirm | ask | other",
  "pickup_raw": "Mỹ Đình",
  "dropoff_raw": "Nội Bài",
  "time_raw": "7h30",
  "seats": 1,
  "confidence": 0.95
}
```

**Điều kiện pass:** `is_booking == true AND confidence > 0.85`

**Rate limit:** 9 req/phút (Gemini free tier = 10 RPM, giữ margin 1).  
**Khi bị throttle hoặc lỗi mạng:** Đẩy vào `OfflineQueueService` (max 50 tin, FIFO).

```mermaid
sequenceDiagram
    participant P as FilterPipeline
    participant RL as RateLimiter
    participant PIR as PiiRedactor
    participant G as GeminiService

    P->>RL: tryAcquire()
    alt throttled
        RL-->>P: false
        P->>OfflineQueue: enqueue(msg)
    else ok
        RL-->>P: true
        P->>PIR: redact(msg.text)
        PIR-->>P: sanitizedText
        P->>G: extract(sanitizedText)
        alt success
            G-->>P: BookingExtraction
        else network error
            G-->>P: throws
            P->>OfflineQueue: enqueue(msg)
        end
    end
```

---

## Tier 4 — Geo Match

**File:** `lib/services/geo_match_service.dart`

```mermaid
flowchart LR
    A[pickup_raw\ndropoff_raw] --> NORM[AbbreviationNormalizer]
    NORM --> GEO[GoongGeocodingService\ngeocoder]
    GEO -->|both coords resolved| HAV[Haversine distance\nvs driver route\n≤ 5 km]
    GEO -->|geocoding failed| FUZZY[Fuzzy text:\nmsg contains\npickup AND dropoff text]
    HAV -->|≤ 5 km| PASS([✅ Match])
    HAV -->|> 5 km| FAIL([❌ No match])
    FUZZY --> PASS2([✅ / ❌])
```

**Radius mặc định:** 5 km (Haversine formula).  
**Fallback text match:** Khi Goong API không trả tọa độ — kiểm tra cả hai địa danh xuất hiện trong tin nhắn.

---

## Alert

**File:** `lib/services/alert_service.dart`

Kích hoạt đồng thời 3 kênh:

| Kênh | Service | Hành vi |
|------|---------|---------|
| Âm thanh | `TtsService` | Đọc "Có khách: [pickup] → [dropoff]" |
| Rung | `VibrationService` | Pattern booking riêng biệt |
| Popup | `OverlayService` | Overlay toàn màn hình hiện pickup/dropoff |

**Dedup:** `DedupTracker` ngăn cùng một tin nhắn kích hoạt cảnh báo 2 lần.

---

## Nguồn tin nhắn

```mermaid
flowchart LR
    NLS["NotificationListenerService\n(Android NLS)"] -->|packageName == com.zing.zalo\nhasContent == true| MERGE
    ACC["ZaloAccessibilityService\n(Kotlin EventChannel)"] -->|source = accessibility| MERGE
    MERGE([Merged broadcast stream]) --> Pipeline
```

- **NLS:** Đọc notification Zalo khi preview được bật.
- **Accessibility:** Đọc text Zalo khi preview bị tắt (quyền `BIND_ACCESSIBILITY_SERVICE`).
- Cả hai stream được merge — tin trùng bị dedup ở bước Alert.

---

## Edge cases

| Tình huống | Xử lý |
|-----------|-------|
| Gemini API key chưa cấu hình | Bỏ qua Tier 3, đi thẳng Tier 4 với fallback extraction |
| Rate limit vượt 9 RPM | Đẩy vào OfflineQueue |
| Mạng offline | `GeminiService` throw → OfflineQueue |
| OfflineQueue đầy (>50) | Drop tin cũ nhất (FIFO) |
| Không có tuyến đường tài xế | Drop tại Tier 4 |
| Tin nhắn trùng | DedupTracker ngăn alert lặp |
