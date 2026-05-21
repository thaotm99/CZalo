# Spec: Authentication

**Module:** `czalo_backend` — `src/modules/auth/`  
**Controller:** `AuthController` · **Service:** `AuthService` · **Strategy:** `JwtStrategy`

---

## Mô tả

Xác thực tài khoản tài xế qua số điện thoại + mật khẩu. Phát JWT access token (15 phút) và refresh token (7 ngày). Hỗ trợ liên kết tài khoản Zalo để lưu token mã hóa phục vụ auto-reply.

---

## Endpoints

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| POST | `/auth/register` | Public | Đăng ký tài khoản mới |
| POST | `/auth/login` | Public | Đăng nhập |
| POST | `/auth/refresh` | Public | Làm mới access token |
| POST | `/auth/zalo-link` | JWT | Liên kết tài khoản Zalo |
| DELETE | `/auth/zalo-link` | JWT | Gỡ liên kết Zalo |

**Rate limit:** 5 request/phút/IP (áp dụng toàn controller).

---

## Luồng đăng ký

```mermaid
sequenceDiagram
    participant App
    participant AC as AuthController
    participant AS as AuthService
    participant DB as PostgreSQL

    App->>AC: POST /auth/register\n{phone, password, displayName}
    AC->>AS: register(dto)
    AS->>DB: findOne WHERE phone = dto.phone
    alt phone đã tồn tại
        DB-->>AS: User
        AS-->>AC: throw ConflictException
        AC-->>App: 409 Phone already registered
    else phone chưa có
        DB-->>AS: null
        AS->>AS: bcrypt.hash(password, 12)
        AS->>DB: save User
        AS->>DB: save UserSettings (defaults)
        AS->>AS: issueTokens(user)
        AS-->>AC: {accessToken, refreshToken, userId}
        AC-->>App: 201 {accessToken, refreshToken, userId}
    end
```

---

## Luồng đăng nhập

```mermaid
sequenceDiagram
    participant App
    participant AC as AuthController
    participant AS as AuthService
    participant DB as PostgreSQL

    App->>AC: POST /auth/login\n{phone, password}
    AC->>AS: login(dto)
    AS->>DB: findOne WHERE phone=dto.phone AND isActive=true\nSELECT id,phone,plan,displayName,isActive,passwordHash
    alt user không tồn tại hoặc inactive
        DB-->>AS: null
        AS-->>App: 401 Invalid credentials
    else user tìm thấy
        DB-->>AS: User
        AS->>AS: bcrypt.compare(password, hash)
        alt sai mật khẩu
            AS-->>App: 401 Invalid credentials
        else đúng mật khẩu
            AS->>DB: UPDATE lastLoginAt = now()
            AS->>AS: issueTokens(user)
            AS-->>App: 200 {accessToken, refreshToken, userId}
        end
    end
```

---

## Luồng refresh token

```mermaid
sequenceDiagram
    participant App
    participant AC as AuthController
    participant JS as JwtService
    participant AS as AuthService

    App->>AC: POST /auth/refresh\n{refreshToken}
    AC->>JS: jwtService.verify(refreshToken, JWT_REFRESH_SECRET)
    alt token không hợp lệ / hết hạn
        JS-->>AC: throws Error
        AC-->>App: 401 Invalid or expired refresh token
    else token hợp lệ
        JS-->>AC: {sub: userId}
        AC->>AS: refresh(userId)
        AS->>DB: findOne WHERE id=userId AND isActive=true
        alt user không tồn tại
            AS-->>App: 401 Unauthorized
        else ok
            AS->>AS: issueTokens(user)
            AS-->>App: 200 {accessToken, refreshToken, userId}
        end
    end
```

---

## Liên kết / Gỡ tài khoản Zalo

```mermaid
sequenceDiagram
    participant App
    participant AC as AuthController
    participant AS as AuthService
    participant DB as PostgreSQL

    Note over App,DB: POST /auth/zalo-link (yêu cầu JWT)
    App->>AC: {zaloUserId, accessToken, refreshToken?}
    AC->>AS: linkZalo(userId, dto)
    AS->>AS: encrypt(accessToken, ENCRYPTION_KEY)\nAES-256-CBC
    AS->>DB: UPDATE users SET\nzaloUserId, zaloAccessToken(encrypted),\nzaloRefreshToken(encrypted|null), zaloLinkedAt
    AS-->>App: 200 {linked: true}

    Note over App,DB: DELETE /auth/zalo-link
    App->>AC: (JWT only)
    AC->>AS: unlinkZalo(userId)
    AS->>DB: UPDATE users SET\nzaloUserId=null, tokens=null, zaloLinkedAt=null
    AS-->>App: 200 {linked: false}
```

---

## JWT Guard flow

```mermaid
flowchart TD
    REQ[Incoming request] --> GUARD[JwtAuthGuard.canActivate]
    GUARD --> PUBLIC{Route có\n@Public\(\)?}
    PUBLIC -->|Yes| ALLOW[✅ Allow through]
    PUBLIC -->|No| PASSPORT[passport-jwt strategy\nextract Bearer token]
    PASSPORT --> VERIFY{JWT valid?}
    VERIFY -->|No| ERR[401 Unauthorized]
    VERIFY -->|Yes| VALIDATE[JwtStrategy.validate\nDB lookup isActive=true]
    VALIDATE --> FOUND{User found?}
    FOUND -->|No| ERR
    FOUND -->|Yes| ATTACH[Attach user to request\nreq.user = user]
    ATTACH --> HANDLER[Route handler]
```

---

## Token structure

```mermaid
classDiagram
    class AccessToken {
        sub: string (userId)
        phone: string
        plan: string (free|pro)
        iat: number
        exp: number (15m)
    }
    class RefreshToken {
        sub: string (userId)
        iat: number
        exp: number (7d)
    }
```

---

## Bảo mật

| Biện pháp | Chi tiết |
|-----------|---------|
| Password hashing | bcrypt, cost factor 12 |
| Zalo token encryption | AES-256-CBC, IV ngẫu nhiên mỗi lần, lưu `iv_hex:ciphertext_hex` |
| JWT expiry | Access: 15 phút · Refresh: 7 ngày |
| Rate limiting | 5 req/phút/IP (brute-force protection) |
| Timing-safe compare | `crypto.timingSafeEqual` cho webhook signatures |
