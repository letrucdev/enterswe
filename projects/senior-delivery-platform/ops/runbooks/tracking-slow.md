# Trang theo dõi chậm hoặc cũ

**Ảnh hưởng:** khách không thấy trạng thái mới. Đơn vẫn được giao.

1. `tracking_location_circuit_open` bằng 1: `dispatch-service` đang chậm hoặc ngừng. Trang vẫn đúng, chỉ thiếu vị trí. Chuyển sang xử lý `dispatch-service`.
2. Chậm dù circuit đóng: xem CPU và số pod. HPA đã chạm mức tối đa chưa?
3. Dữ liệu cũ: xem `platform_outbox_oldest_seconds` của `order-service`. Tăng đều nghĩa là không gửi được vào Kafka.
4. Sai trạng thái dù message đã tới: gửi lại toàn bộ bằng `POST /api/v1/operations/deliveries/replay`. Lệnh này an toàn khi chạy nhiều lần.
