# Spec: Health Check

**Module:** `czalo_backend` — `src/modules/health/`  
**Controller:** `HealthController`

---

## Mô tả

Endpoint công khai kiểm tra trạng thái hệ thống. Dùng cho load balancer, Docker healthcheck, monitoring dashboard.

---

## Endpoint

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| GET | `/health` | Public | Trả về trạng thái server và DB |

---

## Luồng

```mermaid
sequenceDiagram
    participant LB as Load Balancer\n/ Monitor
    participant HC as HealthController
    participant DB as PostgreSQL

    LB->>HC: GET /health
    HC->>DB: SELECT 1
    alt DB phản hồi
        DB-->>HC: ok
        HC-->>LB: 200\n{status:"ok", database:"connected",\ntimestamp, uptime}
    else DB lỗi / timeout
        DB-->>HC: throws Error
        HC-->>LB: 200\n{status:"error", database:"error",\ntimestamp, uptime}
    end
```

> **Lưu ý:** Endpoint luôn trả về HTTP 200 — trạng thái lỗi nằm trong body (`status: "error"`). Điều này giúp monitoring đọc được response ngay cả khi DB down.

---

## Response

**Healthy:**
```json
{
  "status": "ok",
  "timestamp": "2026-05-21T10:30:00.000Z",
  "uptime": 3600,
  "database": "connected"
}
```

**Unhealthy:**
```json
{
  "status": "error",
  "timestamp": "2026-05-21T10:30:00.000Z",
  "uptime": 3600,
  "database": "error"
}
```

| Field | Type | Mô tả |
|-------|------|-------|
| `status` | `"ok" \| "error"` | Trạng thái tổng thể |
| `timestamp` | ISO 8601 | Thời điểm kiểm tra |
| `uptime` | number (giây) | Thời gian server chạy liên tục |
| `database` | `"connected" \| "error"` | Kết nối DB |

---

## Docker healthcheck

Configured in `docker-compose.yml`:

```yaml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -U postgres"]
  interval: 5s
  timeout: 5s
  retries: 5
```
