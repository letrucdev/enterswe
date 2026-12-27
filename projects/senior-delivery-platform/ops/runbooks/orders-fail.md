# Khách không đặt được đơn

**Ảnh hưởng:** công ty không nhận được đơn mới. Đơn đang giao không bị ảnh hưởng.

1. Vừa có bản mới lên không? `kubectl rollout history deployment/order-service`. Có thì quay lui trước, tìm hiểu sau: `kubectl rollout undo deployment/order-service`. Không quay lui về bản trước bước 4 nếu migration trong `db/contract` đã chạy.
2. Lọc log theo `ERROR`, lấy một trace id, xem request chết ở đâu.
3. Lỗi `CannotGetJdbcConnection`: xem số kết nối và câu lệnh chạy lâu trong `pg_stat_activity`.
4. Lỗi chỉ ở một pod: xóa pod đó, giữ lại log.

Đặt đơn không cần Kafka và không cần `dispatch-service`. Đừng tìm nguyên nhân ở đó.
