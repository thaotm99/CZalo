# Spec: Settings & Push Tokens

**Module:** `czalo_backend` — `src/modules/settings/`, `src/modules/push-tokens/`

---

## Settings

### Mô tả

Mỗi user có một bản `user_settings` (1:1). Lưu cấu hình app: bật/tắt lắng nghe, auto-reply, template tin nhắn, âm thanh, v.v.

### Endpoints

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| GET | `/settings` | JWT | Lấy cài đặt hiện tại |
| PATCH | `/settings` | JWT | Cập nhật một phần cài đặt |

### Luồng

```mermaid
sequenceDiagram
    participant App
    participant SC as SettingsController
    participant SS as SettingsService
    participant DB as PostgreSQL

    Note over App,DB: GET /settings
    App->>SC: GET (JWT)
    SC->>SS: findByUserId(userId)
    SS->>DB: SELECT * FROM user_settings WHERE userId=:userId
    alt không tìm thấy
        SS-->>App: 404 Settings not found
    else ok
        DB-->>App: 200 UserSettings
    end

    Note over App,DB: PATCH /settings
    App->>SC: {autoReplyEnabled: true,\nautoReplyTemplate: "Tôi đang lái xe..."}
    SC->>SS: update(userId, dto)
    SS->>DB: UPDATE user_settings SET ... WHERE userId=:userId
    SS->>SS: findByUserId(userId)
    DB-->>App: 200 UserSettings (updated)
```

### Settings fields

| Field | Type | Default | Mô tả |
|-------|------|---------|-------|
| `listening` | boolean | true | Bật/tắt lắng nghe thông báo |
| `autoAccept` | boolean | false | Tự động chấp nhận tin khớp |
| `autoReplyTemplate` | string | null | Mẫu tin nhắn tự động |
| `voiceOn` | boolean | true | Bật TTS |
| `vibrationOn` | boolean | true | Bật rung |
| `overlayOn` | boolean | true | Bật popup overlay |
| `radiusKm` | number | 5.0 | Bán kính tìm kiếm địa lý |

### Database schema

```mermaid
erDiagram
    user_settings {
        uuid id PK
        uuid userId FK UK
        boolean listening
        boolean autoAccept
        text autoReplyTemplate
        boolean voiceOn
        boolean vibrationOn
        boolean overlayOn
        float radiusKm
        timestamptz updatedAt
    }
    users ||--|| user_settings : "has one"
```

---

## Push Tokens

### Mô tả

Lưu FCM token của thiết bị để backend có thể gửi push notification. Mỗi user + platform có tối đa một token (upsert).

### Endpoints

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| PUT | `/push-tokens` | JWT | Đăng ký hoặc cập nhật FCM token |

### Luồng upsert

```mermaid
sequenceDiagram
    participant App
    participant PC as PushTokensController
    participant PS as PushTokensService
    participant DB as PostgreSQL

    App->>PC: PUT /push-tokens\n{platform: "android", token: "fcm-xxx"}
    PC->>PS: upsert(userId, dto)
    PS->>DB: findOne WHERE userId=:userId AND platform=:platform
    alt đã có token cho platform này
        DB-->>PS: PushToken (existing)
        PS->>DB: UPDATE push_tokens SET token=:token WHERE id=:existingId
        PS-->>App: 200 PushToken (updated)
    else chưa có
        DB-->>PS: null
        PS->>DB: INSERT {userId, platform, token}
        PS-->>App: 200 PushToken (created)
    end
```

### Platform logic

```mermaid
flowchart LR
    APP[Flutter App\nonCreate / onResume] -->|Lấy FCM token| FCM[Firebase\nFirebaseMessaging.getToken\(\)]
    FCM --> TOKEN[token string]
    TOKEN --> API[PUT /push-tokens\n{platform: android, token}]
    API --> DB[(push_tokens\nuserId + platform = UNIQUE)]
```

**Constraint:** `UNIQUE(userId, platform)` — mỗi tài xế chỉ có một token cho Android, một cho iOS.

### Database schema

```mermaid
erDiagram
    push_tokens {
        uuid id PK
        uuid userId FK
        enum platform "android | ios"
        text token
        timestamptz updatedAt
    }
    users ||--o{ push_tokens : "has many (1 per platform)"
```
