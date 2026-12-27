## Công nghệ

| Phần | Lựa chọn | Lý do |
|---|---|---|
| Nền | Java 21, Spring Boot 4.2.1, PostgreSQL 17, Flyway | Giữ như dự án Fresher |
| Đăng nhập | Spring Security, OAuth2 Resource Server | Kiểm tra JWT bằng thư viện, không tự viết |
| Gọi dịch vụ nhắn tin | `RestClient`, `@Retryable` | Có sẵn trong Spring Framework 7 |
| Kiểm thử | Testcontainers | Test tự tạo database, không cần cài trước |
| Theo dõi | Actuator, log dạng ECS | Có sẵn trong Spring Boot |

## Quyết định thiết kế

**D-01. Chia package theo chức năng.** `auth`, `account`, `slot`, `appointment`, `reminder`. Sửa một chức năng thì chỉ mở một package. Dự án Fresher chia theo tầng vì chỉ có một chức năng chính.

**D-02. Access token là JWT ký HS256, sống 15 phút.** Cùng một ứng dụng vừa phát vừa kiểm tra token, nên một khóa bí mật là đủ. Khi có service thứ hai cần kiểm tra token thì chuyển sang khóa bất đối xứng.

**D-03. Refresh token là chuỗi ngẫu nhiên, lưu dạng băm SHA-256.** Chuỗi dài 256 bit ngẫu nhiên không đoán được, nên không cần hàm băm chậm như với mật khẩu. Mỗi phiên là một dòng trong `login_session`. Đổi token là một câu `UPDATE` có điều kiện trên dòng đó, nên hai lần đổi song song không cùng thành công.

**D-04. Hủy phiên không hủy access token đã phát.** Token cũ còn dùng được tối đa 15 phút. Đánh đổi này giúp mỗi request không phải tra database để kiểm tra phiên.

**D-05. Quyền theo vai trò đặt ở controller, quyền theo dữ liệu đặt trong truy vấn.** Mọi thao tác trên lịch khám đều đọc qua `AppointmentAccess.visibleTo`. Không có đường nào đọc lịch mà quên kiểm tra chủ sở hữu.

**D-06. Constraint quyết định, service chỉ báo lỗi sớm.** `uq_appointment_active_slot` giữ BR-06, `ex_time_slot_overlap` giữ BR-05. `ApiExceptionHandler` đổi tên constraint thành mã lỗi, nên người thua trong cuộc đua vẫn nhận đúng `SLOT_TAKEN`.

**D-07. `@Version` trên lịch khám.** Bệnh nhân hủy đúng lúc bác sĩ ghi kết quả thì một trong hai nhận 409 `DATA_CONFLICT`, không ai ghi đè lên ai.

**D-08. Nhắc lịch theo kiểu nhận việc trước, gửi sau.** Câu `UPDATE` đánh dấu `reminded_at` rồi commit, sau đó mới gọi dịch vụ nhắn tin. Ứng dụng chết giữa hai bước thì mất một lời nhắc, đổi lại không ai bị nhắc hai lần. Gửi lỗi thì bỏ đánh dấu để lần sau gửi lại.

**D-09. Không có `/api/v2` nên không có cơ chế versioning.** Đường dẫn bắt đầu bằng `/api/v1` để chừa chỗ.

## Điều chưa giải quyết

- Chưa giới hạn số lần đăng nhập sai. Trước khi mở ra internet cần có, thường đặt ở gateway.
- Dòng `login_session` hết hạn chưa được dọn.
- Phản hồi 401 và 403 của Spring Security không có thân, chỉ có header `WWW-Authenticate`.
- Khi dịch vụ nhắn tin đã nhận nhưng phản hồi bị mất, ứng dụng gửi lại với cùng `Idempotency-Key`. Dịch vụ phải hỗ trợ header này thì mới không gửi trùng.
