# Ticket API

Dự án thực hành level Middle: REST API bán vé sự kiện, giữ chỗ 10 phút, trả tiền qua cổng thanh toán, phát vé qua Kafka.

## Yêu cầu

JDK 21 trở lên, Maven 3.9 trở lên, Docker.

## Chạy

Ứng dụng cần một nhà cung cấp danh tính. Chạy dự án `middle-idp` ở một cửa sổ khác, rồi:

```bash
docker compose up -d --wait
export PAYMENT_WEBHOOK_SECRET=$(openssl rand -hex 32)
mvn spring-boot:run
```

Trên PowerShell:

```powershell
docker compose up -d --wait
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:PAYMENT_WEBHOOK_SECRET = [Convert]::ToBase64String($bytes)
mvn spring-boot:run
```

API chạy tại http://localhost:8080. Lấy token tại http://localhost:9000.

Máy không có Docker nhưng có PostgreSQL thì chạy cùng một Kafka và một Redis nằm trong tiến trình:

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/tickets_test mvn spring-boot:test-run
```

Biến đặt ở đầu lệnh như trên dùng cho Git Bash, macOS và Linux. Trong PowerShell, đặt từng biến trước rồi mới chạy lệnh, ví dụ `$env:SPRING_PROFILES_ACTIVE = "no-docker"`.

Cách này dùng khóa webhook `test-only-secret`.

## Xem metric, trace và log

```bash
docker compose --profile observability up -d
OTLP_ENABLED=true TRACE_SAMPLING=1 mvn spring-boot:run
```

Mở Grafana tại http://localhost:3000.

## Giả làm cổng thanh toán

Khi `PAYMENT_GATEWAY_URL` để trống, ứng dụng dùng cổng thanh toán giả. Mã giao dịch của đơn 1 là `fake-1`. Gửi thông báo thành công bằng bash:

```bash
body='{"id":"n-1","paymentRef":"fake-1","status":"SUCCEEDED","amount":200000}'
signature=$(printf '%s' "$body" | openssl dgst -sha256 -hmac "$PAYMENT_WEBHOOK_SECRET" | sed 's/^.* //')
curl -i http://localhost:8080/api/v1/payment-notifications \
  -H "Content-Type: application/json" -H "X-Signature: $signature" -d "$body"
```

## Kiểm thử

```bash
mvn test      # unit test và kiểm tra ranh giới module
mvn verify    # thêm integration test, Testcontainers tự tạo PostgreSQL, Kafka và Redis
```

Máy không có Docker thì dùng PostgreSQL cài sẵn, với database `tickets_test` và tài khoản `tickets`:

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://localhost:5432/tickets_test mvn verify
```

## Thử tải

Kịch bản tự đóng vai nhà cung cấp danh tính ở cổng 9000, nên hãy tắt `middle-idp` trước. Ứng dụng phải đang chạy.

```bash
mvn gatling:test
```

Kết quả nằm trong `target/gatling`.

## Tài liệu đặc tả

- `specs/001-ticket-sales/spec.md`: yêu cầu, quy tắc nghiệp vụ, tiêu chí nghiệm thu
- `specs/001-ticket-sales/plan.md`: công nghệ và quyết định thiết kế
- `specs/001-ticket-sales/tasks.md`: danh sách việc theo thứ tự
- `specs/001-ticket-sales/openapi.yaml`: hợp đồng API
