## Công nghệ

| Phần | Lựa chọn | Lý do |
|---|---|---|
| Nền | Java 21, Spring Boot 4.2.1, PostgreSQL 17, Flyway | Giữ như các dự án trước |
| Gateway | Spring Cloud Gateway Server WebMVC | Đổi hướng từng nhóm đường dẫn mà client không biết |
| Trao đổi bất đồng bộ | Kafka, outbox và inbox trong starter chung | Đã quen từ level Middle |
| Trao đổi đồng bộ | gRPC | Hợp đồng chặt, có deadline sẵn |
| Contract test | Pact | Mỗi bên nhận tự ghi điều nó cần, bên gửi kiểm tra khi build |
| Đọc ghi database | `JdbcClient` | Mọi thay đổi trạng thái là một câu `UPDATE` có điều kiện |
| Triển khai | Kubernetes | Nhiều service, cần thay từng bản mà không dừng |

## Quyết định thiết kế

Bốn quyết định lớn có ADR đầy đủ trong `docs/adr`.

**D-01. Tách từng phần, không viết lại (ADR 0001).** Phần còn lại của ứng dụng cũ sau khi tách chính là `order-service`. Hai phiên bản dùng chung database trong lúc thay nhau.

**D-02. `order-service` điều khiển saga (ADR 0002).** Nó giữ tiền nên nó quyết định khi nào hoàn. `dispatch-service` chỉ nhận lệnh và báo kết quả.

**D-03. Bàn giao điều phối trong một transaction (ADR 0003).** Đổi người điều phối, danh sách tài xế và các đơn đang chờ được ghi vào outbox cùng lúc. Không có lúc nào cả hai bên cùng giao một đơn.

**D-04. Vị trí tài xế lấy bằng gRPC khi cần (ADR 0004).** Vị trí đổi vài giây một lần, gửi qua Kafka thì phần lớn không ai đọc. Đây là lời gọi đồng bộ duy nhất giữa các service và nó được phép thất bại.

**D-05. `DeliveryChanged` mang toàn bộ trạng thái và số phiên bản.** Bên nhận chỉ ghi khi phiên bản lớn hơn cái đang có. Message lặp hoặc tới muộn không gây hại, và nạp dữ liệu ban đầu chỉ là gửi lại message này cho mọi đơn.

**D-06. Trạng thái `CANCELLING`.** Khi hủy, `order-service` chưa biết tài xế đã lấy hàng hay chưa. Trạng thái trung gian nói thật điều đó thay vì đoán.

**D-07. Địa chỉ chỉ nằm trong `DispatchRequested`.** Bên theo dõi không cần địa chỉ nên không nhận. Topic lệnh giữ message 1 ngày.

**D-08. Code dùng chung nằm trong starter và chỉ có phần kỹ thuật.** Outbox, inbox, mẫu lỗi, đọc vai trò. Không có class nghiệp vụ nào dùng chung.

**D-09. Schema đổi theo hai bước.** `V2` chỉ thêm, chạy được với ứng dụng cũ. `V3` xóa phần thừa và chỉ được bật khi không còn ai đọc nó.

**D-10. Kiểm tra token ở cả gateway và service.** Gateway chặn sớm. Service không tin rằng mọi request đều đi qua gateway.

## Message

| Topic | Loại | Ai gửi | Ai nhận |
|---|---|---|---|
| `dispatch-commands` | `DispatchRequested`, `DispatchCancelled`, `CourierHandedOver` | `order-service` | `dispatch-service` |
| `dispatch-events` | `CourierAssigned`, `ParcelPickedUp`, `ParcelDelivered`, `DispatchReleased` | `dispatch-service` | `order-service` |
| `delivery-events` | `DeliveryChanged` | `order-service` | `tracking-service` |

Khóa là mã đơn. Riêng `CourierHandedOver` dùng mã tài xế.

## Các bước chuyển đổi

| Bước | Việc | Quay lui |
|---|---|---|
| 0 | Đặt gateway trước ứng dụng cũ | Trỏ client về ứng dụng cũ |
| 1 | Thay ứng dụng cũ bằng `order-service`, vẫn tự điều phối. `V2` chạy | Chạy lại ứng dụng cũ |
| 2 | Chạy `tracking-service`, nạp dữ liệu, đổi hướng `/tracking` | Đổi hướng lại |
| 3 | Chạy `dispatch-service`, bàn giao, đổi hướng `/couriers` | Không còn. Sửa tiến lên |
| 4 | Tắt phần cũ, chạy `V3` | Khôi phục từ bản sao lưu |

Ở bước 3, API dành cho tài xế trả 503 kèm `Retry-After` từ lúc bàn giao tới lúc gateway đổi hướng. Khách không bị ảnh hưởng.

## Điều chưa giải quyết

- Quay lui sau bàn giao cần chuyển dữ liệu ngược lại, chưa làm.
- `dispatch-service` ngừng lâu thì đơn ở `CANCELLING` lâu, tiền về chậm. Có cảnh báo, chưa có cách tự xử lý.
- Dòng cũ trong `outbox_message` và `processed_message` chưa được dọn.
- Ví nằm chung với đơn. Tách ví là một dự án khác, vì khi đó trừ tiền cũng thành một bước của saga.
