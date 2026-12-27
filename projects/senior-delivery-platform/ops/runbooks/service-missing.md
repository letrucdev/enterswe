# Một service biến mất

**Ảnh hưởng:** tùy service. `gateway`: khách không vào được. `order-service`: khách không đặt được đơn. `tracking-service`: không xem được trạng thái. `dispatch-service`: tài xế không nhận được đơn, tiền của đơn hủy về chậm.

1. `kubectl get pods -l app=<service>`. Không có pod `Running` thì xem `kubectl describe pod` và `kubectl logs --previous`.
2. Pod dừng ngay lúc khởi động: thường do secret, cấu hình hoặc migration. Vừa có bản mới thì quay lui: `kubectl rollout undo deployment/<service>`. Riêng `order-service`, không quay lui về bản trước bước 4 nếu migration trong `db/contract` đã chạy.
3. Pod vẫn chạy và khách vẫn dùng được: Prometheus không đọc được số đo. Xem trang targets của Prometheus. Khi đó các cảnh báo khác của service này cũng im lặng, nên sửa ngay.
