# CZalo

Bộ lọc tin nhắn Zalo cho tài xế xe ghép — tự động nhận diện khách đặt xe và phát cảnh báo âm thanh khi có tin nhắn phù hợp.

## Tổng quan hệ thống

```
czalo/
├── czalo_backend/   # NestJS REST API + PostgreSQL
└── czalo_app/       # Flutter Android app
```

**Luồng hoạt động:**
1. App Android đọc thông báo Zalo qua NotificationListenerService
2. Gửi nội dung lên backend để xử lý / lưu trữ
3. Backend lọc theo keyword, trả về kết quả
4. App phát cảnh báo TTS / rung nếu tin nhắn khớp

---

## Yêu cầu môi trường

| Công cụ | Phiên bản tối thiểu |
|---------|---------------------|
| Node.js | 20.x |
| npm | 10.x |
| Docker + Docker Compose | 24+ |
| Flutter SDK | 3.12.0 |
| Dart SDK | 3.12.0 |
| Android SDK | API 26+ (Android 8.0) |
| PostgreSQL (nếu không dùng Docker) | 16 |

---

## Backend (`czalo_backend`)

### 1. Cài đặt dependencies

```bash
cd czalo_backend
npm install
```

### 2. Tạo file `.env`

```bash
cp .env.example .env   # nếu có sẵn, hoặc tạo mới như bên dưới
```

Nội dung `.env` tối thiểu:

```env
NODE_ENV=development
PORT=3000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=czalo_db

# JWT — dùng chuỗi ngẫu nhiên >= 32 ký tự
JWT_SECRET=change-me-to-a-random-string-at-least-32-chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=another-random-string-at-least-32-chars-here
JWT_REFRESH_EXPIRES_IN=7d

# Mã hóa Zalo token lưu DB (>= 16 ký tự)
ENCRYPTION_KEY=change-me-16-plus

# Payment webhooks (tùy chọn — chỉ cần khi dùng thanh toán)
SEPAY_WEBHOOK_SECRET=
MOMO_WEBHOOK_SECRET=
ZALOPAY_KEY2=
```

> Tạo chuỗi ngẫu nhiên nhanh: `openssl rand -hex 32`

### 3. Khởi động database

**Dùng Docker (khuyến nghị):**

```bash
# Chỉ chạy PostgreSQL
docker compose up postgres -d

# Hoặc chạy cả backend + DB cùng lúc
docker compose up -d
```

**Không dùng Docker:**

```bash
# Tạo database thủ công
psql -U postgres -c "CREATE DATABASE czalo_db;"

# Chạy migration khởi tạo schema
psql -U postgres -d czalo_db -f system-db/migrations/001_init_schema.sql
```

### 4. Chạy backend

```bash
# Development (hot reload)
npm run start:dev

# Production
npm run build
npm run start:prod
```

API khả dụng tại: `http://localhost:3000`  
Swagger UI: `http://localhost:3000/api`

---

## Flutter App (`czalo_app`)

### 1. Cài đặt Flutter

Nếu chưa cài Flutter, làm theo hướng dẫn tại [flutter.dev/get-started](https://docs.flutter.dev/get-started/install).

Hoặc dùng script có sẵn trong repo (macOS Apple Silicon):

```bash
cd ..
bash setup-flutter-macos-m4.sh
```

Kiểm tra cài đặt:

```bash
flutter doctor
```

### 2. Kết nối thiết bị Android

- Bật **Developer Options** trên điện thoại
- Bật **USB Debugging**
- Cắm cáp USB vào máy
- Xác nhận kết nối:

```bash
flutter devices
```

### 3. Cài đặt dependencies

```bash
cd czalo_app
flutter pub get
```

### 4. Cấu hình backend URL

Mở file `lib/services/api_key_store.dart` và cập nhật base URL trỏ về backend:

- **Emulator Android:** `http://10.0.2.2:3000`
- **Thiết bị thật (cùng mạng):** `http://<IP-máy-tính>:3000`
- **Production:** URL server thực tế

### 5. Chạy app

```bash
# Chạy trên thiết bị/emulator đang kết nối
flutter run

# Chỉ định thiết bị cụ thể
flutter run -d <device-id>
```

Hoặc dùng Makefile (từ thư mục gốc `czalo/`):

```bash
make run          # emulator-5554
make run-device   # chọn thiết bị thủ công
```

### 6. Cấp quyền Android (bắt buộc)

Sau khi cài app lần đầu, cần cấp thủ công các quyền sau:

| Quyền | Vị trí |
|-------|--------|
| Truy cập thông báo | Cài đặt → Ứng dụng → CZalo → Quyền thông báo |
| Hiển thị trên ứng dụng khác | Cài đặt → Ứng dụng → CZalo → Hiển thị trên đầu |
| Khởi động cùng hệ thống | Cài đặt → Ứng dụng → CZalo → Tự khởi động |

---

## Testing

### Unit tests (backend)

```bash
cd czalo_backend

# Chạy tất cả unit tests
npm test

# Watch mode
npm run test:watch

# Coverage report (ngưỡng: 80%)
npm run test:cov
```

### E2E tests (backend — cần Docker)

```bash
cd czalo_backend

# Tự động spin up DB test, chạy, rồi teardown
npm run test:e2e

# Nếu Docker test DB đang chạy sẵn
npm run test:e2e:manual
```

Cần tạo file `.env.test`:

```env
NODE_ENV=test
DB_HOST=localhost
DB_PORT=5433
DB_USERNAME=czalo
DB_PASSWORD=czalo_test_pw
DB_DATABASE=czalo_test
JWT_SECRET=test-secret-at-least-32-characters-long
JWT_REFRESH_SECRET=test-refresh-secret-32-characters-ok
ENCRYPTION_KEY=test-enc-key-16+
```

### Load tests (backend — cần k6)

```bash
# Cài k6
brew install k6   # macOS

cd czalo_backend

npm run test:load           # smoke test
npm run test:load:auth      # auth endpoint
npm run test:load:messages  # messages endpoint
```

### Flutter tests

```bash
cd czalo_app
flutter test
```

---

## Build APK

```bash
cd czalo_app
flutter build apk --release
# Output: build/app/outputs/flutter-apk/app-release.apk

# Hoặc dùng Makefile
make build-apk
```

---

## Docker (toàn bộ stack)

```bash
cd czalo_backend

# Chạy PostgreSQL + backend
docker compose up -d

# Xem logs
docker compose logs -f backend

# Dừng
docker compose down

# Xóa cả data
docker compose down -v
```

---

## Cấu trúc thư mục

```
czalo_backend/
├── src/
│   ├── common/          # Guards, filters, interceptors, utils
│   ├── config/          # DB config, env validation
│   └── modules/
│       ├── auth/        # Đăng ký, đăng nhập, JWT, Zalo link
│       ├── keywords/    # Từ khóa lọc tin nhắn
│       ├── messages/    # Tin nhắn nhận từ app
│       ├── settings/    # Cài đặt người dùng
│       ├── subscriptions/ # Gói Pro + webhook thanh toán
│       ├── push-tokens/ # FCM push token
│       └── health/      # Health check endpoint
├── system-db/
│   ├── entities/        # TypeORM entities
│   └── migrations/      # SQL schema khởi tạo
└── test/                # E2E tests

czalo_app/
├── lib/
│   ├── router/          # GoRouter config
│   ├── screens/         # UI screens
│   ├── services/        # API client, notification bridge, filter
│   ├── store/           # Riverpod providers
│   └── utils/           # PII redactor, rate limiter
└── test/                # Flutter unit tests
```

---

## API nhanh

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/auth/register` | Đăng ký tài khoản |
| POST | `/auth/login` | Đăng nhập |
| POST | `/auth/refresh` | Làm mới access token |
| GET | `/messages` | Danh sách tin nhắn |
| GET/PATCH | `/settings` | Cài đặt app |
| GET/POST | `/keywords` | Từ khóa lọc |
| PUT | `/push-tokens` | Đăng ký FCM token |
| GET | `/health` | Kiểm tra trạng thái server |

Xem đầy đủ tại Swagger: `http://localhost:3000/api`
