# CZalo — Feature Specs

Mỗi file mô tả một chức năng: endpoint, flow diagram, edge case, schema.

| # | Chức năng | Scope | File |
|---|-----------|-------|------|
| 1 | [Message Filter Pipeline](./01-message-filter-pipeline.md) | App (Flutter) | Core pipeline lọc Zalo → cảnh báo |
| 2 | [Authentication](./02-authentication.md) | Backend | Đăng ký, đăng nhập, JWT, Zalo link |
| 3 | [Message Management](./03-message-management.md) | Backend | Lưu/xem/cập nhật tin nhắn |
| 4 | [Keyword Management](./04-keyword-management.md) | Backend | Từ khóa filter/hide |
| 5 | [Subscription & Payment](./05-subscription-payment.md) | Backend | Gói Pro + webhook SePay/MoMo/ZaloPay |
| 6 | [Settings & Push Tokens](./06-settings-and-push-tokens.md) | Backend | Cài đặt app + FCM token |
| 7 | [Health Check](./07-health-check.md) | Backend | Liveness endpoint |

---

## System overview

```mermaid
flowchart TB
    subgraph ANDROID["Android Device"]
        NLS[NotificationListenerService]
        ACC[AccessibilityService]
        APP[Flutter App]
        NLS --> APP
        ACC --> APP
    end

    subgraph PIPELINE["Filter Pipeline (App)"]
        T1[Tier 1\nKeyword filter]
        T3[Tier 3\nGemini AI]
        T4[Tier 4\nGeo match]
        ALERT[Alert\nTTS + Vibration + Overlay]
        T1 --> T3 --> T4 --> ALERT
    end

    subgraph BACKEND["NestJS Backend"]
        AUTH[Auth\n/auth]
        MSG[Messages\n/messages]
        KW[Keywords\n/keywords]
        SET[Settings\n/settings]
        SUB[Subscriptions\n/subscriptions]
        PT[Push Tokens\n/push-tokens]
        HLT[Health\n/health]
    end

    subgraph DB["PostgreSQL"]
        USERS[(users)]
        MSGS[(messages)]
        KWS[(keywords)]
        SETS[(user_settings)]
        SUBS[(subscriptions)]
        PTOK[(push_tokens)]
    end

    subgraph EXTERNAL["External Services"]
        GEMINI[Gemini 2.5 Flash]
        GOONG[Goong Geocoding]
        PAYMENT[SePay / MoMo / ZaloPay]
    end

    APP --> PIPELINE
    APP <-->|REST API| BACKEND
    BACKEND <--> DB
    T3 --> GEMINI
    T4 --> GOONG
    PAYMENT -->|webhook| SUB
```
