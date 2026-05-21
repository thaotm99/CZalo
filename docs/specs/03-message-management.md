# Spec: Message Management

**Module:** `czalo_backend` — `src/modules/messages/`  
**Controller:** `MessagesController` · **Service:** `MessagesService`

---

## Mô tả

Lưu trữ và quản lý tin nhắn Zalo được app gửi lên. Tài xế có thể xem lại lịch sử, lọc theo trạng thái, và cập nhật quyết định (chấp nhận/từ chối).

---

## Endpoints

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| POST | `/messages` | JWT | Tạo tin nhắn mới (NLS bridge gửi lên) |
| GET | `/messages` | JWT | Danh sách có phân trang + filter |
| PATCH | `/messages/:id/status` | JWT | Cập nhật trạng thái |

---

## Luồng tạo tin nhắn

```mermaid
sequenceDiagram
    participant App as Flutter App\n(NLS Bridge)
    participant MC as MessagesController
    participant MS as MessagesService
    participant DB as PostgreSQL

    App->>MC: POST /messages\n{content, zaloSenderId,\nzaloConversationId, receivedAt, matched}
    MC->>MS: create(userId, dto)
    MS->>DB: INSERT INTO messages\n{...dto, userId}
    DB-->>MS: Message
    MS-->>App: 201 Message
```

---

## Luồng lấy danh sách tin nhắn

```mermaid
flowchart TD
    REQ["GET /messages\n?page=1&limit=20\n&status=unread\n&matched=true\n&fromDate=...&toDate=..."] --> MC[MessagesController]
    MC --> MS[MessagesService.findAll]
    MS --> QB[QueryBuilder\nm.userId = :userId\nORDER BY receivedAt DESC]
    QB --> F1{status\nprovided?}
    F1 -->|Yes| FA[AND m.status = :status]
    F1 -->|No| F2
    FA --> F2{matched\nprovided?}
    F2 -->|Yes| FB[AND m.matched = :matched]
    F2 -->|No| F3
    FB --> F3{fromDate\nprovided?}
    F3 -->|Yes| FC[AND m.receivedAt >= :fromDate]
    F3 -->|No| F4
    FC --> F4{toDate\nprovided?}
    F4 -->|Yes| FD[AND m.receivedAt <= :toDate]
    F4 -->|No| EXEC
    FD --> EXEC[getManyAndCount\nSKIP\(page-1\)*limit\nTAKE limit]
    EXEC --> RESP["{items, total, page, limit, pages}"]
```

---

## Luồng cập nhật trạng thái

```mermaid
sequenceDiagram
    participant App
    participant MC as MessagesController
    participant MS as MessagesService
    participant DB as PostgreSQL

    App->>MC: PATCH /messages/:id/status\n{status: "accepted"|"declined"|"read"|"missed"}
    MC->>MS: updateStatus(userId, id, dto)
    MS->>DB: findOne WHERE id=:id AND userId=:userId
    alt không tìm thấy
        DB-->>MS: null
        MS-->>App: 404 Message not found
    else tìm thấy
        DB-->>MS: Message
        MS->>MS: Build updates = {status}
        MS->>MS: Terminal status?\n(accepted | declined)
        alt terminal
            MS->>MS: updates.repliedAt = now()
        end
        MS->>DB: UPDATE messages SET updates WHERE id=:id
        MS-->>App: 200 Message (updated)
    end
```

---

## Message Status State Machine

```mermaid
stateDiagram-v2
    [*] --> unread: POST /messages (tạo mới)
    unread --> read: Tài xế mở xem
    unread --> accepted: Tài xế chấp nhận
    unread --> declined: Tài xế từ chối
    unread --> missed: Không phản hồi
    read --> accepted: Tài xế chấp nhận
    read --> declined: Tài xế từ chối
    accepted --> [*]: repliedAt = now()
    declined --> [*]: repliedAt = now()
    missed --> [*]
```

**Terminal statuses** (`accepted`, `declined`): tự động set `repliedAt = now()`.

---

## Database schema

```mermaid
erDiagram
    messages {
        uuid id PK
        uuid userId FK
        text content
        varchar zaloSenderId
        varchar zaloConversationId
        boolean matched
        enum status
        timestamptz receivedAt
        timestamptz repliedAt
        timestamptz createdAt
    }
    users ||--o{ messages : "has many"
```

---

## Query params

| Param | Type | Mô tả |
|-------|------|-------|
| `page` | number | Trang hiện tại (default: 1) |
| `limit` | number | Số item/trang (default: 20) |
| `status` | enum | `unread\|read\|accepted\|declined\|missed` |
| `matched` | boolean | Chỉ lấy tin khớp keyword |
| `fromDate` | ISO date | Lọc từ ngày |
| `toDate` | ISO date | Lọc đến ngày |

---

## Response pagination

```json
{
  "items": [...],
  "total": 150,
  "page": 2,
  "limit": 20,
  "pages": 8
}
```
