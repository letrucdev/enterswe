## Công nghệ

| Phần | Lựa chọn | Lý do |
|---|---|---|
| Nền | Node.js 26, TypeScript 6, NestJS 12, Express 5 | NestJS chia ứng dụng thành module và tự nối các lớp |
| Database | PostgreSQL 17, TypeORM 1.1 qua `@nestjs/typeorm` | Giữ như dự án Fresher |
| Đăng nhập | `@nestjs/authentication` | Phát và kiểm tra JWT, xoay refresh token, băm mật khẩu bằng thư viện, không tự viết |
| Kiểm tra dữ liệu | Zod 4 với `StandardSchemaValidationPipe` của NestJS | Một schema vừa kiểm tra vừa cho kiểu TypeScript |
| Ngày giờ | `Temporal` | Có sẵn từ Node.js 26, tính đúng ngày và giờ theo múi giờ phòng khám |
| Gọi dịch vụ nhắn tin | `@nestjs/http-client` | Có sẵn timeout và thử lại |
| Việc định kỳ | `@nestjs/schedule` | Có múi giờ và không chạy chồng lên chính nó |
| Theo dõi | `@nestjs/terminus`, `nestjs-pino` | Health check và log JSON kèm mã request |
| Kiểm thử | Vitest, supertest, Testcontainers | Test tự tạo database, không cần cài trước |

## Quyết định thiết kế

**D-01. Mỗi chức năng là một module.** `auth`, `account`, `slot`, `appointment`, `reminder`. Sửa một chức năng thì chỉ mở một thư mục. Dự án Fresher chia theo tầng vì chỉ có một chức năng chính.

**D-02. Access token là JWT ký HS256, sống 15 phút.** Cùng một ứng dụng vừa phát vừa kiểm tra token, nên một khóa bí mật là đủ. Khi có service thứ hai cần kiểm tra token thì chuyển sang khóa bất đối xứng.

**D-03. Refresh token do thư viện tạo, database chỉ giữ SHA-256.** Mỗi lần đăng nhập là một dòng `login_session`, mỗi lần đổi token thêm một dòng `refresh_token`. Token đã dùng được giữ lại để nhận ra lần dùng thứ hai. Đánh dấu đã dùng là một câu `UPDATE` có điều kiện, nên hai lần đổi song song không cùng thành công.

**D-04. Hủy phiên không hủy access token đã phát.** Token cũ còn dùng được tối đa 15 phút. Đánh đổi này giúp mỗi request không phải tra database để kiểm tra phiên.

**D-05. Mặc định đóng.** Guard đăng nhập áp cho mọi route, route công khai phải ghi `@Public()`. Quyền theo vai trò đặt ở controller bằng `@Roles()`. Quyền theo dữ liệu đặt trong truy vấn `visibleAppointments`, nên không có đường nào đọc lịch mà quên kiểm tra chủ sở hữu.

**D-06. Constraint quyết định, service chỉ báo lỗi sớm.** `uq_appointment_active_slot` giữ BR-06, `ex_time_slot_overlap` giữ BR-05. `ProblemFilter` đổi tên constraint thành mã lỗi, nên người thua trong cuộc đua vẫn nhận đúng `SLOT_TAKEN`.

**D-07. So phiên bản trong câu `UPDATE`.** `@VersionColumn` chỉ tăng số, `save()` không so số cũ. Vì vậy mọi thay đổi lịch khám đi qua `UPDATE ... WHERE id = ? AND version = ?`. Bệnh nhân hủy đúng lúc bác sĩ ghi kết quả thì một trong hai nhận 409 `DATA_CONFLICT`, không ai ghi đè lên ai.

**D-08. Nhắc lịch theo kiểu nhận việc trước, gửi sau.** Câu `UPDATE` đánh dấu `reminded_at` và tự commit, sau đó mới gọi dịch vụ nhắn tin. Ứng dụng chết giữa hai bước thì mất một lời nhắc, đổi lại không ai bị nhắc hai lần. Gửi lỗi thì bỏ đánh dấu để lần sau gửi lại.

**D-09. Không có `/api/v2` nên không có cơ chế versioning.** Đường dẫn bắt đầu bằng `/api/v1` để chừa chỗ.

## Khác với bản Spring Boot

- Phản hồi 401 và 403 có thân dạng Problem Details.
- Kiểm tra vai trò chạy trước kiểm tra dữ liệu, nên người không có quyền luôn nhận 403.
- Gọi sai phương thức HTTP nhận 404 thay vì 405, vì Express không phân biệt hai trường hợp.
- Phiên hết hạn của một tài khoản được dọn ở lần đăng nhập hoặc đổi token kế tiếp của tài khoản đó.

## Điều chưa giải quyết

- Chưa giới hạn số lần đăng nhập sai. Trước khi mở ra internet cần có, thường đặt ở gateway.
- Phiên hết hạn của người không quay lại vẫn nằm trong database.
- Hai bản cùng khởi động trên một database chưa có bảng thì một bản báo lỗi migration rồi tự thử lại. Muốn log sạch thì chạy migration thành một bước riêng trước khi triển khai.
- Khi dịch vụ nhắn tin đã nhận nhưng phản hồi bị mất, ứng dụng gửi lại với cùng `Idempotency-Key`. Dịch vụ phải hỗ trợ header này thì mới không gửi trùng.
