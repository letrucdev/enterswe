Làm theo thứ tự. Mỗi task kết thúc bằng một lần chạy test và một commit.

### Giai đoạn 1: Khung dự án

- [ ] **T-01** Tạo dự án, `Env`, `DatabaseModule` và migration `create-clinic-tables` theo ERD.
- [ ] **T-02** Testcontainers và một test khởi động được ứng dụng.
- [ ] **T-03** `ErrorCode`, `BusinessError`, `ProblemFilter`, `validationPipe`.

### Giai đoạn 2: Đăng nhập

- [ ] **T-04** `Account`, đăng ký bệnh nhân. (UC-01, BR-01, BR-02)
- [ ] **T-05** `AuthModule`, `JwtAuth`, `RolesGuard`, đăng nhập. (UC-01, AC-01)
- [ ] **T-06** `PostgresRefreshTokenStore` qua bộ test hợp đồng của thư viện: đổi token, phát hiện dùng lại, đăng xuất. (BR-13, AC-07)
- [ ] **T-07** Lễ tân đầu tiên và tạo tài khoản nhân viên. (UC-02, BR-03)

### Giai đoạn 3: Khung giờ

- [ ] **T-08** Test của `SlotPolicy` rồi `SlotPolicy`. (BR-04, AC-10)
- [ ] **T-09** Mở, xóa, liệt kê khung giờ trống. (UC-03, BR-05, BR-14, AC-02, AC-06)

### Giai đoạn 4: Lịch khám

- [ ] **T-10** Test của `Appointment` rồi `Appointment`. (BR-08 đến BR-10)
- [ ] **T-11** Đặt lịch, gồm test hai người đặt cùng lúc. (UC-04, AC-03)
- [ ] **T-12** `visibleAppointments`, xem danh sách và chi tiết. (UC-08, BR-11, AC-04)
- [ ] **T-13** Hủy, chuyển, ghi kết quả. (UC-05 đến UC-07, AC-05)

### Giai đoạn 5: Nhắc lịch

- [ ] **T-14** `HttpReminderGateway` với server giả: timeout, thử lại, không thử lại khi 4xx. (UC-09)
- [ ] **T-15** `ReminderClaims` và `ReminderJob`. (BR-12, AC-08, AC-09, AC-11)

### Giai đoạn 6: Đưa ra ngoài

- [ ] **T-16** Health check, log có cấu trúc, mã request.
- [ ] **T-17** `Dockerfile` và pipeline CI.
- [ ] **T-18** Đi hết bảng nghiệm thu, đối chiếu với source mẫu.
