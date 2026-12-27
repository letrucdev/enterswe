# Trang theo dõi trả lỗi

**Ảnh hưởng:** khách không xem được trạng thái. Đặt đơn và giao hàng không bị ảnh hưởng.

1. Vừa có bản mới lên không? `kubectl rollout history deployment/tracking-service`. Có thì quay lui trước, tìm hiểu sau: `kubectl rollout undo deployment/tracking-service`.
2. Lọc log theo `ERROR`, lấy một trace id, xem request chết ở đâu.
3. Lỗi `CannotGetJdbcConnection`: xem số kết nối trong `pg_stat_activity`. Mọi service dùng chung một máy chủ PostgreSQL, giới hạn nằm trong `k8s/tracking-service.yaml`.

`dispatch-service` hỏng không gây lỗi ở đây. Trang chỉ thiếu vị trí tài xế.
