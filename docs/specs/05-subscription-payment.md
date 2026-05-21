# Spec: Subscription & Payment

**Module:** `czalo_backend` — `src/modules/subscriptions/`  
**Controller:** `SubscriptionsController` · **Services:** `SubscriptionsService`, `WebhookVerifierService`

---

## Mô tả

Quản lý gói Pro cho tài xế. Tạo subscription ở trạng thái `pending`, sau đó cổng thanh toán gọi webhook để kích hoạt. Hỗ trợ SePay, MoMo, ZaloPay.

---

## Endpoints

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| GET | `/subscriptions` | JWT | Lịch sử đăng ký |
| POST | `/subscriptions` | JWT | Tạo subscription mới (pending) |
| POST | `/subscriptions/webhook/:provider` | Public | Webhook từ cổng thanh toán |

---

## Gói và giá

| Plan | Thời hạn | Giá (VND) |
|------|----------|-----------|
| `monthly` | 30 ngày | 99,000 |
| `quarterly` | 90 ngày | 249,000 |
| `yearly` | 365 ngày | 799,000 |

---

## Luồng tạo subscription

```mermaid
sequenceDiagram
    participant App
    participant SC as SubscriptionsController
    participant SS as SubscriptionsService
    participant DB as PostgreSQL

    App->>SC: POST /subscriptions\n{planType: "monthly", paymentMethod: "sepay"}
    SC->>SS: create(userId, dto)
    SS->>SS: startedAt = now()\nexpiresAt = startedAt + PLAN_DAYS[planType]
    SS->>DB: INSERT subscription\n{userId, planType, amount,\nstartedAt, expiresAt,\npaymentMethod, status: PENDING}
    DB-->>App: 201 Subscription (status: pending)
    Note over App: App dùng subscription.id\nhoặc paymentReference\nđể tạo order trên cổng thanh toán
```

---

## Luồng webhook thanh toán

```mermaid
sequenceDiagram
    participant PG as Payment Gateway\n(SePay/MoMo/ZaloPay)
    participant SC as SubscriptionsController
    participant WV as WebhookVerifierService
    participant SS as SubscriptionsService
    participant DB as PostgreSQL

    PG->>SC: POST /subscriptions/webhook/:provider\nHeaders: X-Sepay-Signature / X-Momo-Signature / X-Zalopay-Mac\nBody (raw): {reference, amount, ...}

    SC->>WV: verify(provider, headers, rawBody)
    WV->>WV: HMAC-SHA256(rawBody, webhookSecret)\ntiming-safe compare
    alt chữ ký sai
        WV-->>SC: throw BadRequestException
        SC-->>PG: 400 Invalid signature
    else chữ ký đúng
        WV-->>SC: ok
        SC->>SC: extract reference\nbody.reference || partnerCode+orderId || ""
        SC->>SS: activateFromWebhook(reference)
        SS->>DB: findOne WHERE paymentReference=:ref
        alt không tìm thấy hoặc không phải PENDING
            SS-->>SC: return (no-op)
        else tìm thấy, status=PENDING
            SS->>DB: UPDATE subscriptions SET status=ACTIVE
            SS->>DB: UPDATE users SET plan=PRO, planExpiresAt=sub.expiresAt
            SS-->>SC: ok
        end
        SC-->>PG: 200 ok
    end
```

---

## Webhook signature verification

```mermaid
flowchart TD
    REQ[Webhook request] --> PROV{provider?}
    PROV -->|sepay| SEP[Header: x-sepay-signature\nor x-signature]
    PROV -->|momo| MOM[Header: x-momo-signature\nor x-signature]
    PROV -->|zalopay| ZAL[Header: x-zalopay-mac\nor x-signature]
    PROV -->|unknown| WARN[Log warning\nSkip check]

    SEP --> CALC[HMAC-SHA256\nrawBody + webhookSecret]
    MOM --> CALC
    ZAL --> CALC

    CALC --> CMP{timingSafeEqual\nexpected vs candidate?}
    CMP -->|match| OK[✅ Continue]
    CMP -->|mismatch| ERR[400 BadRequestException]

    WARN --> OK2[✅ Continue\n(unsafe — log only)]
```

**Timing-safe compare** (`crypto.timingSafeEqual`) — ngăn timing attack đoán secret.

---

## Subscription Status State Machine

```mermaid
stateDiagram-v2
    [*] --> pending: POST /subscriptions
    pending --> active: Webhook nhận được\nvà verified
    pending --> expired: Không thanh toán\n(manual/cron)
    active --> expired: planExpiresAt reached
    active --> cancelled: Admin cancel
    expired --> [*]
    cancelled --> [*]
```

---

## Reference extraction (MoMo vs SePay)

```mermaid
flowchart LR
    BODY[Webhook body] --> R1{body.reference\ntồn tại?}
    R1 -->|Yes| USE1[reference = body.reference\n— SePay format]
    R1 -->|No| R2{body.partnerCode\n+ body.orderId?}
    R2 -->|Yes| USE2[reference = partnerCode + orderId\n— MoMo format]
    R2 -->|No| USE3[reference = ''\n— fallback, no-op]
```

---

## Database schema

```mermaid
erDiagram
    subscriptions {
        uuid id PK
        uuid userId FK
        enum planType "monthly|quarterly|yearly"
        int amount
        timestamptz startedAt
        timestamptz expiresAt
        varchar paymentReference
        varchar paymentMethod
        enum status "pending|active|expired|cancelled"
        timestamptz createdAt
    }
    users {
        uuid id PK
        enum plan "free|pro"
        timestamptz planExpiresAt
    }
    users ||--o{ subscriptions : "has many"
```
