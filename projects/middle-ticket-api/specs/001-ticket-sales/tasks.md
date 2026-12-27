Làm theo thứ tự. Mỗi task kết thúc bằng một lần chạy test và một commit.

### Giai đoạn 1: Khung dự án

- [ ] **T-01** Tạo dự án, `compose.yaml`, `V1__create_ticket_tables.sql` theo ERD.
- [ ] **T-02** Cấu hình test: PostgreSQL, Kafka, Redis và một issuer giả.
- [ ] **T-03** `ModuleStructureTest`, `ErrorCode`, `ApiExceptionHandler`.
- [ ] **T-04** `SecurityConfig`: issuer, audience, vai trò. (AC-12)

### Giai đoạn 2: Sự kiện

- [ ] **T-05** Tạo, sửa, công bố sự kiện. (UC-01, BR-01 đến BR-03)
- [ ] **T-06** Tìm kiếm và keyset pagination. (UC-02, AC-13)
- [ ] **T-07** Cache chi tiết và tồn vé. (D-07, AC-08, AC-09)

### Giai đoạn 3: Đặt vé

- [ ] **T-08** `Inventory`: trừ và trả tồn. (BR-05)
- [ ] **T-09** Đặt vé, gồm test 200 người cùng đặt. (UC-03, AC-01, AC-02, AC-03)
- [ ] **T-10** Hủy và hết hạn. (UC-05, UC-06, AC-04)

### Giai đoạn 4: Message

- [ ] **T-11** `Outbox`, `OutboxRelay`. (D-05, AC-10)
- [ ] **T-12** `Inbox`, dead letter topic. (D-06)

### Giai đoạn 5: Thanh toán và vé

- [ ] **T-13** `PaymentGateway`: timeout, circuit breaker. (AC-11)
- [ ] **T-14** Nhận thông báo: chữ ký, trùng, sai số tiền. (BR-10, BR-14, AC-05, AC-06)
- [ ] **T-15** Phát vé. (BR-12, AC-05)
- [ ] **T-16** Hoàn tiền khi tiền về muộn. (UC-07, AC-07)

### Giai đoạn 6: Đo

- [ ] **T-17** Trace đi từ request qua outbox tới consumer.
- [ ] **T-18** Metric của outbox và cảnh báo.
- [ ] **T-19** Kịch bản thử tải, đo và so với yêu cầu phi chức năng.
- [ ] **T-20** Đi hết bảng nghiệm thu, đối chiếu với source mẫu.
