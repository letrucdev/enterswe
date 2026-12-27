Làm theo thứ tự. Sau mỗi task, hệ thống vẫn chạy được và mọi test đạt.

### Giai đoạn 1: Hiểu cái đang có

- [ ] **T-01** Chạy `monolith`, đi hết các use case, vẽ context map của nó.
- [ ] **T-02** Viết `docs/adr/0001`. Nhờ một người khác đọc và phản biện.
- [ ] **T-03** Viết test mô tả hành vi hiện tại của API. Các test này phải đạt ở mọi bước sau.

### Giai đoạn 2: Chuẩn bị

- [ ] **T-04** Gateway đứng trước ứng dụng cũ. (Bước 0)
- [ ] **T-05** Starter: outbox, inbox, mẫu lỗi, vai trò. (D-08)
- [ ] **T-06** `order-service` thay ứng dụng cũ, migration mở rộng. (Bước 1, D-09)

### Giai đoạn 3: Tách phần theo dõi

- [ ] **T-07** `DeliveryChanged` cho mọi thay đổi trạng thái. (D-05)
- [ ] **T-08** `tracking-service`: nhận message, trang theo dõi. (UC-04, BR-12, AC-05)
- [ ] **T-09** Nạp dữ liệu ban đầu, so sánh hai bên, đổi hướng. (Bước 2)

### Giai đoạn 4: Tách phần điều phối

- [ ] **T-10** `dispatch-service`: tài xế, việc, giao việc. (UC-03, AC-03)
- [ ] **T-11** Saga trong `order-service`: giao, hủy, hết giờ. (UC-02, UC-05, AC-02, AC-04)
- [ ] **T-12** Contract test cho mọi message. (AC-10)
- [ ] **T-13** Bàn giao. (UC-06, Bước 3)
- [ ] **T-14** Vị trí tài xế qua gRPC: deadline, giới hạn, ngắt mạch, token riêng. (BR-13, AC-07, AC-11)
- [ ] **T-15** Tắt phần cũ, rồi ở lần triển khai sau mới chạy migration thu gọn. (Bước 4 và 5)

### Giai đoạn 5: Vận hành

- [ ] **T-16** Test toàn bộ quá trình chuyển đổi khi đang có tải. (AC-08, AC-09)
- [ ] **T-17** Gây lỗi: tắt và làm chậm `dispatch-service`. (AC-06, AC-07)
- [ ] **T-18** Manifest Kubernetes và test kiểm tra chúng. (AC-12)
- [ ] **T-19** SLO, cảnh báo theo tốc độ đốt ngân sách lỗi, runbook.
- [ ] **T-20** Thử tải, so với SLO, đi hết bảng nghiệm thu.
