## Bối cảnh

Bạn đọc hay gọi điện xin giữ sách thêm. Thủ thư đang phải nhận trả rồi cho mượn lại, nên lịch sử mượn bị sai: một lần đọc thành hai phiếu.

## Mục tiêu

Thủ thư gia hạn được một phiếu đang mở, và phiếu vẫn là một.

## Ngoài phạm vi

- Bạn đọc tự gia hạn. API vẫn chỉ dành cho thủ thư.
- Chặn gia hạn khi có người khác chờ cuốn sách, vì hệ thống chưa có đặt trước.
- Hủy một lần gia hạn.

## Quy tắc nghiệp vụ

Mã nối tiếp đặc tả 001.

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-11 | Chỉ gia hạn được phiếu đang mở. | `LOAN_ALREADY_RETURNED` |
| BR-12 | Bạn đọc bị khóa không được gia hạn. | `MEMBER_LOCKED` |
| BR-13 | Phiếu đã quá hạn không được gia hạn. Đúng thời điểm `dueAt` vẫn còn hạn. | `LOAN_OVERDUE` |
| BR-14 | Mỗi phiếu được gia hạn tối đa 1 lần. | `RENEWAL_LIMIT_REACHED` |
| BR-15 | Hạn mới là hạn cũ cộng đúng 14 ngày (14 x 24 giờ), không tính từ lúc bấm gia hạn. | |

Hệ thống kiểm tra theo thứ tự: phiếu tồn tại, BR-11, BR-12, BR-13, BR-14. Lỗi đầu tiên gặp phải là lỗi được trả về.

## Đặc tả use case

### UC-07 Gia hạn phiếu mượn

- **Tác nhân:** Thủ thư
- **Luồng chính:** Thủ thư gửi mã phiếu. Hệ thống kiểm tra các quy tắc theo thứ tự đã nêu, đổi hạn trả theo BR-15, trả về phiếu với hạn mới và số lần đã gia hạn.
- **Luồng lỗi:** Phiếu không tồn tại thì trả về 404. Vi phạm một quy tắc thì trả về 409, và phiếu giữ nguyên.
- **Kết quả:** Số bản còn lại của đầu sách không đổi.

## Tiêu chí nghiệm thu

- **AC-09:** Cho phiếu còn hạn, khi gia hạn, thì hạn mới muộn hơn hạn cũ đúng 14 ngày và số lần gia hạn là 1.
- **AC-10:** Cho phiếu đã gia hạn một lần, khi gia hạn nữa, thì trả về 409 với mã `RENEWAL_LIMIT_REACHED` và hạn trả không đổi.
- **AC-11:** Cho phiếu quá hạn, khi gia hạn, thì trả về 409 với mã `LOAN_OVERDUE`.
- **AC-12:** Cho phiếu còn hạn, khi hai request gia hạn tới cùng lúc, thì chỉ một request thành công.
- **AC-13:** Cho phiếu mượn đã có từ trước khi nâng cấp, khi xem phiếu, thì số lần gia hạn là 0.
