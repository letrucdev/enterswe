## Bối cảnh

Một phòng khám nhỏ nhận lịch qua điện thoại và ghi vào bảng tính. Hai bệnh nhân từng bị xếp cùng một giờ, và nhiều người quên lịch. Hệ thống mới là một REST API cho ứng dụng của phòng khám, có đăng nhập cho ba vai trò.

## Mục tiêu

- Bệnh nhân tự đặt và hủy lịch, không cần gọi điện.
- Không bao giờ có hai lịch đang hiệu lực trong cùng một khung giờ.
- Mỗi người chỉ thấy dữ liệu thuộc về mình.
- Bệnh nhân được nhắc vào ngày trước khi khám, và chỉ một lần.

## Ngoài phạm vi

- Thanh toán, đơn thuốc, hồ sơ bệnh án.
- Quên mật khẩu, xác minh email, đăng nhập bằng Google. Dự án Middle dùng OIDC cho các phần này.
- Giao diện người dùng.

## Thuật ngữ

| Thuật ngữ | Tên trong code | Nghĩa |
|---|---|---|
| Tài khoản | `Account` | Người đăng nhập được, có đúng một vai trò. |
| Vai trò | `Role` | `PATIENT`, `DOCTOR` hoặc `RECEPTIONIST`. |
| Khung giờ | `TimeSlot` | Khoảng thời gian một bác sĩ nhận khám một người. |
| Lịch khám | `Appointment` | Một bệnh nhân đặt một khung giờ. |
| Lịch còn hiệu lực | trạng thái khác `CANCELLED` | Lịch đang giữ chỗ hoặc đã khám. |
| Phiên đăng nhập | `LoginSession` | Một lần đăng nhập trên một thiết bị. |
| Giờ phòng khám | `clinic.time-zone` | Múi giờ `Asia/Ho_Chi_Minh`. |

## Quy tắc nghiệp vụ

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-01 | Email không trùng, không phân biệt hoa thường. | `EMAIL_EXISTS` |
| BR-02 | Mật khẩu có ít nhất 8 ký tự và dài tối đa 72 byte. | `VALIDATION_FAILED` |
| BR-03 | Người tự đăng ký luôn là bệnh nhân. Chỉ lễ tân tạo được tài khoản bác sĩ và lễ tân. | HTTP 403 |
| BR-04 | Khung giờ dài từ 15 đến 60 phút, bắt đầu trong tương lai, nằm trong khoảng 07:00 đến 19:00 của cùng một ngày theo giờ phòng khám. | `SLOT_TIME_INVALID` |
| BR-05 | Các khung giờ của một bác sĩ không chồng lên nhau. | `SLOT_OVERLAP` |
| BR-06 | Mỗi khung giờ có tối đa một lịch còn hiệu lực. | `SLOT_TAKEN` |
| BR-07 | Không đặt hoặc chuyển vào khung giờ đã bắt đầu. | `SLOT_STARTED` |
| BR-08 | Bệnh nhân chỉ hủy được khi còn ít nhất 12 giờ. Lễ tân hủy được bất cứ lúc nào. | `CANCEL_TOO_LATE` |
| BR-09 | Lịch đã hủy hoặc đã khám thì không hủy, chuyển hay ghi kết quả được nữa. | `APPOINTMENT_CLOSED` |
| BR-10 | Bác sĩ chỉ ghi kết quả sau khi khung giờ đã bắt đầu. | `APPOINTMENT_NOT_STARTED` |
| BR-11 | Bệnh nhân chỉ thấy lịch của mình, bác sĩ chỉ thấy lịch thuộc khung giờ của mình, lễ tân thấy tất cả. Lịch của người khác được trả lời như không tồn tại. | `APPOINTMENT_NOT_FOUND` |
| BR-12 | Lịch của ngày mai, tính theo giờ phòng khám, được nhắc một lần. Chuyển sang giờ khác thì được nhắc lại. | |
| BR-13 | Refresh token chỉ dùng được một lần. Dùng lại token cũ thì cả phiên đăng nhập bị hủy. | `REFRESH_TOKEN_INVALID` |
| BR-14 | Không xóa khung giờ đã từng có lịch. | `SLOT_IN_USE` |

Khi đặt lịch, hệ thống kiểm tra theo thứ tự: khung giờ tồn tại, BR-07, BR-06. Khi hủy: lịch nhìn thấy được (BR-11), BR-09, BR-08.

## Đặc tả use case

### UC-01 Đăng ký và đăng nhập

- **Tác nhân:** Mọi người
- **Luồng chính:** Bệnh nhân đăng ký bằng email, mật khẩu, họ tên. Khi đăng nhập, hệ thống trả access token sống 15 phút và refresh token sống 7 ngày.
- **Luồng phụ:** Đổi refresh token lấy cặp token mới theo BR-13. Đăng xuất thì phiên bị hủy.
- **Luồng lỗi:** Sai email hoặc sai mật khẩu đều trả cùng một lỗi `BAD_CREDENTIALS`.

### UC-02 Tạo tài khoản nhân viên

- **Tác nhân:** Lễ tân
- **Luồng chính:** Lễ tân nhập email, mật khẩu, họ tên và vai trò bác sĩ hoặc lễ tân.
- **Điều kiện trước:** Lễ tân đầu tiên được tạo từ cấu hình khi ứng dụng khởi động.

### UC-03 Mở khung giờ

- **Tác nhân:** Bác sĩ
- **Luồng chính:** Bác sĩ gửi giờ bắt đầu và kết thúc. Hệ thống kiểm tra BR-04, BR-05.
- **Luồng phụ:** Xóa khung giờ của mình theo BR-14.

### UC-04 Đặt lịch

- **Tác nhân:** Bệnh nhân
- **Luồng chính:** Bệnh nhân xem các khung giờ còn trống của một bác sĩ trong một ngày, chọn một khung và gửi lý do khám.
- **Luồng lỗi:** Khung giờ vừa có người khác đặt thì báo `SLOT_TAKEN`.

### UC-05 Hủy lịch

- **Tác nhân:** Bệnh nhân, lễ tân
- **Kết quả:** Lịch chuyển sang `CANCELLED`, khung giờ trống trở lại.

### UC-06 Chuyển lịch

- **Tác nhân:** Lễ tân
- **Luồng chính:** Lễ tân chuyển một lịch sang khung giờ khác. Hệ thống kiểm tra BR-09, BR-07, BR-06.

### UC-07 Ghi kết quả khám

- **Tác nhân:** Bác sĩ
- **Luồng chính:** Bác sĩ ghi kết quả cho lịch của mình. Lịch chuyển sang `COMPLETED`.

### UC-08 Xem lịch

- **Tác nhân:** Bệnh nhân, bác sĩ, lễ tân
- **Luồng chính:** Lọc theo trạng thái và khoảng ngày, sắp theo giờ khám, có phân trang. Phạm vi nhìn thấy theo BR-11.

### UC-09 Nhắc lịch

- **Tác nhân:** Hệ thống
- **Luồng chính:** Mỗi giờ từ 09:00 đến 18:00 theo giờ phòng khám, hệ thống tìm lịch `BOOKED` của ngày mai chưa được nhắc và gửi lời nhắc.
- **Luồng lỗi:** Gửi thất bại thì lần chạy sau gửi lại.

## Tiêu chí nghiệm thu

- **AC-01:** Khi gọi API mà không có token, thì trả về 401.
- **AC-02:** Cho bệnh nhân đã đăng nhập, khi mở khung giờ, thì trả về 403.
- **AC-03:** Cho khung giờ trống, khi hai bệnh nhân đặt cùng lúc, thì đúng một người nhận 201, người kia nhận 409 `SLOT_TAKEN`.
- **AC-04:** Cho lịch của bệnh nhân A, khi bệnh nhân B xem hoặc hủy, thì trả về 404.
- **AC-05:** Cho lịch còn 13 giờ nữa, khi bệnh nhân hủy, thì thành công và khung giờ đặt lại được. Còn 11 giờ thì nhận 409 `CANCEL_TOO_LATE`.
- **AC-06:** Cho bác sĩ có khung 09:00 đến 09:30, khi mở khung 09:15 đến 09:45, thì nhận 409 `SLOT_OVERLAP`. Khung 09:30 đến 10:00 thì được.
- **AC-07:** Khi dùng một refresh token lần thứ hai, thì nhận 401 và refresh token mới nhất của phiên đó cũng không dùng được nữa.
- **AC-08:** Khi hai tiến trình nhắc lịch chạy cùng lúc, thì mỗi lịch được nhắc đúng một lần.
- **AC-09:** Khi gửi lời nhắc thất bại, thì lần chạy sau gửi lại lịch đó.
- **AC-10:** Cho lịch 00:30 sáng giờ UTC, khi xét ngày khám, thì hệ thống dùng ngày theo giờ phòng khám, không dùng ngày UTC.
- **AC-11:** Khi lễ tân chuyển một lịch đã nhắc sang ngày khác, thì lịch đó được nhắc lại.

## Yêu cầu phi chức năng

- Thời gian lưu theo UTC, trả về dạng ISO 8601.
- Mật khẩu và refresh token không được lưu ở dạng đọc được, không xuất hiện trong log.
- Log không chứa email, họ tên, lý do khám hay kết quả khám.
- Mỗi trang tối đa 50 phần tử, không sinh một câu SQL cho mỗi dòng.
- Lỗi nghiệp vụ trả về theo Problem Details (RFC 9457).
