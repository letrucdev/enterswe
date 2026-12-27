# 0004. Lấy vị trí tài xế bằng gRPC khi cần

- Trạng thái: chấp nhận
- Ngày: 2027-01-25

## Bối cảnh

Trang theo dõi hiện vị trí tài xế. Vị trí đổi vài giây một lần, còn phần lớn đơn không có ai đang mở trang theo dõi.

## Các lựa chọn

1. **Gửi mọi vị trí qua Kafka.** Trang theo dõi không phụ thuộc ai, nhưng phần lớn message không ai đọc.
2. **Gọi `dispatch-service` khi có người xem.** Ít dữ liệu, nhưng thêm một lời gọi đồng bộ.

## Quyết định

Chúng ta gọi khi cần, bằng gRPC. Lời gọi có deadline 200 ms, tối đa 20 lời gọi cùng lúc và một circuit breaker. Token của service được lấy ở luồng nền, và một request đợi nó tối đa 100 ms. Thất bại thì trang theo dõi trả lời mà không có vị trí.

## Hệ quả

- `tracking-service` phải trả lời đúng khi không có `dispatch-service`. Có test cho cả hai trường hợp: tắt hẳn và chậm.
- Vị trí tài xế là dữ liệu nhạy cảm, nên lời gọi dùng token riêng của service với scope `couriers.read`.
- Nếu sau này số người xem tăng gấp trăm lần thì xem lại quyết định này.
