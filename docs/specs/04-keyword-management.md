# Spec: Keyword Management

**Module:** `czalo_backend` — `src/modules/keywords/`  
**Controller:** `KeywordsController` · **Service:** `KeywordsService`

---

## Mô tả

Mỗi tài xế có bộ từ khóa riêng để:
- **Filter** (`filter`): Chỉ cảnh báo khi tin chứa từ khóa này (whitelist địa danh, VD: "Nội Bài").
- **Hide** (`hide`): Bỏ qua tin chứa từ khóa này dù đã qua filter (blacklist người gửi, VD: "admin").

---

## Endpoints

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| GET | `/keywords?type=filter\|hide` | JWT | Lấy danh sách (tùy chọn lọc theo type) |
| POST | `/keywords` | JWT | Thêm một từ khóa |
| PUT | `/keywords/bulk` | JWT | Thay toàn bộ keywords của một type |
| DELETE | `/keywords/:id` | JWT | Xóa một từ khóa |

---

## Luồng CRUD

```mermaid
sequenceDiagram
    participant App
    participant KC as KeywordsController
    participant KS as KeywordsService
    participant DB as PostgreSQL

    Note over App,DB: GET /keywords?type=filter
    App->>KC: getAll(user, type?)
    KC->>KS: findAll(userId, type?)
    KS->>DB: SELECT * WHERE userId=:userId [AND type=:type]\nORDER BY createdAt ASC
    DB-->>App: Keyword[]

    Note over App,DB: POST /keywords
    App->>KC: {keyword, type}
    KC->>KS: create(userId, dto)
    KS->>DB: INSERT {keyword, type, userId}
    DB-->>App: 201 Keyword

    Note over App,DB: DELETE /keywords/:id
    App->>KC: id param
    KC->>KS: remove(userId, id)
    KS->>DB: findOne WHERE id=:id AND userId=:userId
    alt không tìm thấy
        DB-->>App: 404 Keyword not found
    else ok
        KS->>DB: remove(keyword)
        DB-->>App: 204 No Content
    end
```

---

## Bulk Replace

Thay toàn bộ keywords của một type bằng danh sách mới (atomic — xóa hết rồi insert).

```mermaid
sequenceDiagram
    participant App
    participant KS as KeywordsService
    participant DB as PostgreSQL

    App->>KS: PUT /keywords/bulk\n{type: "filter", keywords: ["Nội Bài","Mỹ Đình"]}
    KS->>DB: DELETE WHERE userId=:userId AND type=:type
    KS->>KS: Map keywords → entities
    KS->>DB: INSERT bulk entities
    DB-->>App: 200 Keyword[] (new list)
```

**Use case:** App gửi toàn bộ danh sách sau khi user chỉnh sửa — không cần tracking thêm/xóa từng cái.

---

## Keyword types

```mermaid
flowchart LR
    MSG[Tin nhắn Zalo] --> KF[KeywordFilterService\nTier 1]
    FILTER_KWS[(filter keywords\nNội Bài, Mỹ Đình...)] --> KF
    HIDE_KWS[(hide keywords\nadmin, spam...)] --> KF
    KF -->|có filter keyword\nVÀ không có hide keyword| PASS[✅ Tiếp tục pipeline]
    KF -->|thiếu filter keyword\nHOẶC có hide keyword| DROP[🗑 Drop]
```

---

## Database schema

```mermaid
erDiagram
    keywords {
        uuid id PK
        uuid userId FK
        varchar keyword
        enum type "filter | hide"
        timestamptz createdAt
    }
    users ||--o{ keywords : "has many"
```

---

## Validation rules

| Field | Rule |
|-------|------|
| `keyword` | Non-empty string |
| `type` | Enum: `filter` hoặc `hide` |
| `keywords[]` (bulk) | ArrayNotEmpty — ít nhất 1 phần tử |
