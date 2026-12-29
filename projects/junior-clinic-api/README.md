# Clinic API

Dự án thực hành level Junior: REST API đặt lịch khám, có đăng nhập, phân quyền và nhắc lịch.

## Yêu cầu

JDK 21 trở lên, Maven 3.9 trở lên, Docker.

## Chạy

Ứng dụng cần một khóa ký token và không có khóa mặc định. Tạo khóa rồi đặt vào biến môi trường.

```bash
docker compose up -d --wait
export CLINIC_JWT_SECRET=$(openssl rand -base64 32)
export CLINIC_FIRSTRECEPTIONIST_EMAIL=letan@example.com
export CLINIC_FIRSTRECEPTIONIST_PASSWORD=doi-mat-khau-nay
mvn spring-boot:run
```

Trên PowerShell:

```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:CLINIC_JWT_SECRET = [Convert]::ToBase64String($bytes)
$env:CLINIC_FIRSTRECEPTIONIST_EMAIL = "letan@example.com"
$env:CLINIC_FIRSTRECEPTIONIST_PASSWORD = "doi-mat-khau-nay"
mvn spring-boot:run
```

API chạy tại http://localhost:8080. Hai biến `FIRSTRECEPTIONIST` tạo tài khoản lễ tân đầu tiên, chỉ cần cho lần chạy đầu.

## Kiểm thử

```bash
mvn test      # unit test, không cần database
mvn verify    # thêm integration test, Testcontainers tự tạo PostgreSQL trong Docker
```

Máy không có Docker thì dùng PostgreSQL cài sẵn, với database `clinic_test` và tài khoản `clinic`:

```bash
SPRING_PROFILES_ACTIVE=local-db TEST_DB_URL=jdbc:postgresql://localhost:5432/clinic_test mvn verify
```

Biến đặt ở đầu lệnh như trên dùng cho Git Bash, macOS và Linux. Trong PowerShell, đặt từng biến trước rồi mới chạy lệnh, ví dụ `$env:SPRING_PROFILES_ACTIVE = "local-db"`.

## Tài liệu đặc tả

- `specs/001-appointments/spec.md`: yêu cầu, quy tắc nghiệp vụ, tiêu chí nghiệm thu
- `specs/001-appointments/plan.md`: công nghệ và quyết định thiết kế
- `specs/001-appointments/tasks.md`: danh sách việc theo thứ tự
- `specs/001-appointments/openapi.yaml`: hợp đồng API
