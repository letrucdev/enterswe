# Delivery platform

Dự án thực hành level Senior: tách một ứng dụng giao hàng đang chạy thành ba service mà khách không nhận ra.

| Thư mục | Nội dung |
|---|---|
| `monolith` | Ứng dụng lúc bắt đầu |
| `order-service` | Đơn giao, ví, điều khiển saga. Package `legacy` là phần chuyển tiếp |
| `dispatch-service` | Tài xế, tìm tài xế, vị trí qua gRPC |
| `tracking-service` | Trang theo dõi, đọc từ bản sao riêng |
| `gateway` | Địa chỉ duy nhất client biết |
| `platform-spring-boot-starter` | Outbox, inbox, mẫu lỗi, vai trò |
| `dispatch-api` | Hợp đồng gRPC |
| `pacts` | Hợp đồng message, do bên nhận viết |
| `system-tests` | Chạy các service thật: chuyển đổi khi có tải, gây lỗi, thử tải |
| `k8s`, `ops` | Manifest, cảnh báo, runbook |

## Yêu cầu

JDK 21 trở lên, Maven 3.9 trở lên, Docker.

## Chạy hệ thống đã tách

Các service cần một nhà cung cấp danh tính. Chạy dự án `middle-idp` ở một cửa sổ khác, rồi:

```bash
docker compose up -d --wait
mvn package -DskipTests
```

Mỗi lệnh sau chạy ở một cửa sổ riêng:

```bash
java -jar order-service/target/order-service-1.0.0.jar
java -jar dispatch-service/target/dispatch-service-1.0.0.jar
DISPATCH_CLIENT_SECRET=tracking-service java -jar tracking-service/target/tracking-service-1.0.0.jar
java -jar gateway/target/gateway-1.0.0.jar
```

Trên PowerShell, đặt biến trước rồi chạy: `$env:DISPATCH_CLIENT_SECRET = "tracking-service"`.

Client gọi http://localhost:8080. Lấy token tại http://localhost:9000 bằng `an`, `courier1` hoặc `operator`, mật khẩu trùng tên. Nạp ví bằng token của `operator`, gọi thẳng `order-service`:

```bash
curl -X POST http://localhost:8081/api/v1/wallets/an/top-ups \
  -H "Authorization: Bearer $OPERATOR" -H "Idempotency-Key: $(uuidgen)" \
  -H "Content-Type: application/json" -d '{"amount": 500000}'
```

## Đi lại từng bước chuyển đổi

Bắt đầu với database trống (`docker compose down -v`), chạy `monolith` bằng `PORT=8081`, rồi theo bảng trong `specs/001-split-monolith/plan.md`. `order-service` ở bước 1 tới 3 chạy với `SPRING_PROFILES_ACTIVE=migration`, ở bước 4 bỏ profile đó, và chỉ ở bước 5 mới thêm `FLYWAY_LOCATIONS=classpath:db/migration,classpath:db/contract`. Từ đó giữ nguyên biến này. Gateway đổi hướng bằng `ORDER_URL`, `COURIERS_URL` và `TRACKING_URL`.

Test `MigrationUnderTrafficIT` làm đúng các bước này.

## Kiểm thử

```bash
mvn test                        # unit test, contract test, kiểm tra manifest
mvn verify                      # thêm integration test và test toàn hệ thống
mvn verify -Pload -DskipTests -DskipITs   # thử tải, kết quả trong system-tests/target/gatling
```

Đừng thêm `-T` để build song song: các module cùng đọc và ghi thư mục `pacts`, nên contract test có thể hỏng ngẫu nhiên.

Máy không có Docker thì dùng PostgreSQL cài sẵn, với tài khoản `delivery` và các database trống `monolith_test`, `order_test`, `dispatch_test`, `tracking_test`, `system_orders`, `system_dispatch`, `system_tracking`. Test xóa sạch ba database `system_*` mỗi lần chạy.

```bash
SPRING_PROFILES_ACTIVE=no-docker TEST_DB_HOST=localhost:5432 mvn verify
```

Biến đặt ở đầu lệnh như trên dùng cho Git Bash, macOS và Linux. Trong PowerShell, đặt từng biến trước rồi mới chạy lệnh, ví dụ `$env:SPRING_PROFILES_ACTIVE = "no-docker"`.

## Đưa lên Kubernetes

```bash
kubectl create namespace delivery
kubectl -n delivery create secret generic order-service \
  --from-file=spring.datasource.username=username.txt --from-file=spring.datasource.password=password.txt
kubectl apply -k k8s
```

Mỗi service có một secret trùng tên. `tracking-service` có thêm khóa `spring.security.oauth2.client.registration.dispatch.client-secret`. Địa chỉ trong `k8s` là ví dụ, hãy thay bằng của bạn.
