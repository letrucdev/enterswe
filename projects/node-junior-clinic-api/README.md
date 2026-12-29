# Clinic API (NestJS)

Dự án thực hành level Junior của mảng Node.js: REST API đặt lịch khám, có đăng nhập, phân quyền và nhắc lịch. Cùng đặc tả với dự án Spring Boot `junior-clinic-api`.

## Yêu cầu

Node.js 26 trở lên, Docker.

## Chạy

Ứng dụng cần một khóa ký token và không có khóa mặc định.

```bash
docker compose up -d --wait
npm ci
cp .env.example .env
npm start
```

Trước khi chạy `npm start`, mở `.env` và điền:

- `CLINIC_JWT_SECRET`: tạo bằng `node -e "console.log(crypto.randomBytes(32).toString('base64'))"`
- `CLINIC_FIRST_RECEPTIONIST_EMAIL` và `CLINIC_FIRST_RECEPTIONIST_PASSWORD`: tạo tài khoản lễ tân đầu tiên, chỉ cần cho lần chạy đầu

API chạy tại http://localhost:8080. Ứng dụng tự chạy migration lúc khởi động.

Khi đang viết code, mở hai terminal: `npm run build:watch` và `npm run dev`.

## Kiểm thử

```bash
npm test                    # unit test, không cần database
npm run test:integration    # Testcontainers tự tạo PostgreSQL trong Docker
npm run verify              # lint, kiểm tra kiểu, mọi test và build
```

Muốn dùng PostgreSQL có sẵn thì đặt `TEST_DATABASE_URL`. Test xóa sạch database đó:

```bash
TEST_DATABASE_URL=postgres://clinic:clinic@localhost:5434/clinic_test npm run test:integration
```

Biến đặt ở đầu lệnh như trên dùng cho Git Bash, macOS và Linux. Trong PowerShell, đặt từng biến trước rồi mới chạy lệnh, ví dụ `$env:TEST_DATABASE_URL = "postgres://clinic:clinic@localhost:5434/clinic_test"`.

Sửa `tsconfig.json` mà test vẫn báo lỗi cũ thì chạy `npx vitest --clearCache`.

## Tài liệu đặc tả

- `specs/001-appointments/spec.md`: yêu cầu, quy tắc nghiệp vụ, tiêu chí nghiệm thu
- `specs/001-appointments/plan.md`: công nghệ và quyết định thiết kế
- `specs/001-appointments/tasks.md`: danh sách việc theo thứ tự
- `specs/001-appointments/openapi.yaml`: hợp đồng API
