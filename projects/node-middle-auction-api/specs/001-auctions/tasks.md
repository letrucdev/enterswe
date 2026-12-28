Làm theo thứ tự. Mỗi task kết thúc bằng một lần chạy test và một commit.

### Giai đoạn 1: Khung dự án

- [x] **T-01** Tạo dự án, `compose.yaml` với PostgreSQL, Redis, Kafka, Keycloak, migration đầu tiên.
- [x] **T-02** Cấu hình test: ba container và một issuer giả.
- [x] **T-03** Ranh giới module trong ESLint. (D-01)
- [x] **T-04** Đăng nhập bằng JWKS, vai trò `ADMIN`. (AC-30)

### Giai đoạn 2: Phiên đấu giá

- [x] **T-05** Tạo, sửa, công bố phiên. (UC-01, BR-01 đến BR-04)
- [x] **T-06** Tìm kiếm và keyset pagination. (UC-02, AC-31)
- [x] **T-07** `LockedAuctions`, outbox. (D-02, D-04)

### Giai đoạn 3: Tiền cọc

- [x] **T-08** `PaymentGateway`: timeout, circuit breaker. (AC-28)
- [x] **T-09** Nhận thông báo: chữ ký, trùng, sai số tiền. (BR-25, BR-26, AC-21)
- [x] **T-10** Đặt cọc. (UC-03, BR-06, BR-07)
- [x] **T-11** Hoàn tiền, thử lại, cho chạy lại. (UC-10, BR-28, BR-29, AC-20)

### Giai đoạn 4: Trả giá

- [x] **T-12** Trả giá, gồm test 50 người cùng trả. (UC-05, AC-01 đến AC-05)
- [x] **T-13** Gia hạn phút chót. (BR-15, AC-08, AC-09)
- [x] **T-14** Giới hạn tần suất. (BR-16, AC-06)

### Giai đoạn 5: Kết thúc phiên

- [x] **T-15** Đóng phiên. (UC-06, AC-10, AC-11, AC-13)
- [x] **T-16** Trả tiền mua, quá hạn, người kế tiếp. (UC-07, UC-08, AC-14 đến AC-18)
- [x] **T-17** Hủy phiên. (UC-09, AC-19)
- [x] **T-18** Hẹn giờ bằng BullMQ và lượt quét. (D-05, AC-12)

### Giai đoạn 6: Thời gian thực

- [x] **T-19** Consumer Kafka, inbox, tin báo. (BR-32, AC-27)
- [x] **T-20** Gateway Socket.IO, đăng nhập lúc kết nối. (UC-04, AC-23, AC-24, AC-25)
- [x] **T-21** Redis adapter, test hai server. (AC-22, AC-26)

### Giai đoạn 7: Vận hành và đo

- [x] **T-22** Cache chi tiết phiên. (D-11)
- [x] **T-23** Trace đi từ request qua outbox và Kafka, metric của việc đóng phiên và outbox.
- [x] **T-24** Kịch bản k6, đo và so với yêu cầu phi chức năng.
- [x] **T-25** Đi hết bảng nghiệm thu, đối chiếu với source mẫu.
