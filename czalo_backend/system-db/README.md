# CZalo — Database Schema

PostgreSQL schema cho CZalo backend (NestJS + TypeORM).

## Tables

| Table | Description |
|---|---|
| `users` | Driver accounts (phone-based auth) |
| `user_settings` | Per-user app config (1:1 with users) |
| `keywords` | Filter & hide keywords per user |
| `messages` | All captured Zalo messages |
| `subscriptions` | Pro plan purchase records |
| `push_tokens` | FCM tokens for Android push |

## ER Diagram

```mermaid
erDiagram
  users {
    uuid id PK
    varchar phone UK
    varchar display_name
    varchar password_hash
    enum plan
    timestamptz plan_expires_at
    varchar zalo_user_id UK
    text zalo_access_token
    text zalo_refresh_token
    timestamptz zalo_linked_at
    boolean is_active
    timestamptz last_login_at
    timestamptz created_at
    timestamptz updated_at
  }

  user_settings {
    uuid id PK
    uuid user_id FK UK
    boolean listening
    boolean auto_accept
    text auto_reply_template
    boolean voice_on
    decimal voice_speed
    integer notice_duration
    integer font_size
    enum notice_style
    enum voice_indicator_style
    varchar accent_color
  }

  keywords {
    uuid id PK
    uuid user_id FK
    varchar keyword
    enum type
    timestamptz created_at
  }

  messages {
    uuid id PK
    uuid user_id FK
    varchar zalo_group_id
    varchar group_name
    varchar sender_id
    varchar sender_name
    varchar sender_avatar
    text content
    boolean matched
    text[] matched_keywords
    enum status
    text reply_text
    timestamptz replied_at
    timestamptz received_at
    timestamptz created_at
  }

  subscriptions {
    uuid id PK
    uuid user_id FK
    enum plan_type
    integer amount
    timestamptz started_at
    timestamptz expires_at
    varchar payment_method
    varchar payment_reference
    enum status
  }

  push_tokens {
    uuid id PK
    uuid user_id FK
    text token
    enum platform
  }

  users ||--|| user_settings : "has"
  users ||--o{ keywords : "owns"
  users ||--o{ messages : "receives"
  users ||--o{ subscriptions : "purchases"
  users ||--o{ push_tokens : "registers"
```

## Enum Types

| Enum | Values |
|---|---|
| `plan_type` | `free`, `pro` |
| `keyword_type` | `filter`, `hide` |
| `message_status` | `unread`, `read`, `accepted`, `missed`, `declined` |
| `notice_style` | `top`, `center`, `bottom` |
| `voice_indicator_style` | `waveform`, `pulse`, `speaker` |
| `subscription_plan_type` | `monthly`, `quarterly`, `yearly` |
| `subscription_status` | `pending`, `active`, `expired`, `cancelled` |
| `device_platform` | `android`, `ios` |

## Plan Pricing (VND)

| Plan | Duration | Amount |
|---|---|---|
| monthly | 30 days | 99,000 |
| quarterly | 90 days | 249,000 |
| yearly | 365 days | 799,000 |

## Security Notes

- `zalo_access_token` và `zalo_refresh_token` phải encrypt trước khi lưu (AES-256 hoặc pgcrypto)
- `password_hash` dùng bcrypt (rounds=12)
- Không log `content` của messages nếu `matched = false`
