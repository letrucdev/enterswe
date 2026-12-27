## Bối cảnh

Một đơn vị tổ chức sự kiện bán vé qua trang web cũ. Lần mở bán gần nhất có hàng nghìn người vào cùng một phút. Trang web đứng, 40 người trả tiền cho vé không còn, và nhiều người bị trừ tiền hai lần. Hệ thống mới là một REST API cho web và ứng dụng di động.

## Mục tiêu

- Không bao giờ bán quá số vé.
- Mỗi lần trả tiền thành công đều dẫn tới vé, hoặc được hoàn tiền.
- Trang sự kiện vẫn đọc được khi đang mở bán.
- Khi có sự cố, tìm được một đơn hàng đã đi qua những đâu.

## Ngoài phạm vi

- Chọn chỗ ngồi theo số ghế, mã giảm giá, bán lại vé.
- Phòng chờ ảo và chống bot. Hai phần này thường đặt ở CDN hoặc gateway.
- Lưu số thẻ. Người mua nhập thẻ trên trang của cổng thanh toán.
- Giao diện người dùng.

## Thuật ngữ

| Thuật ngữ | Tên trong code | Nghĩa |
|---|---|---|
| Sự kiện | `Event` | Một buổi diễn ở một nơi, một giờ. |
| Loại vé | `TicketType` | Hạng vé của một sự kiện, có giá và số lượng. |
| Tồn vé | `Inventory` | Số vé còn đặt được của một loại. |
| Đơn hàng | `TicketOrder` | Một người mua một số vé cùng loại. |
| Giữ chỗ | trạng thái `PENDING` | Vé đã trừ khỏi tồn, đang đợi trả tiền. |
| Cổng thanh toán | `PaymentGateway` | Dịch vụ ngoài thu tiền và hoàn tiền. |
| Thông báo | `PaymentNotification` | Lời gọi từ cổng thanh toán báo kết quả. |
| Vé | `Ticket` | Mã vào cửa của một người. |

## Quy tắc nghiệp vụ

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-01 | Sự kiện diễn ra trong tương lai và mở bán trước giờ diễn. | `EVENT_TIME_INVALID` |
| BR-02 | Chỉ người tạo mới thấy và sửa được sự kiện chưa công bố. Sau khi công bố, chỉ sửa được tên và địa điểm. | `EVENT_NOT_FOUND`, `EVENT_PUBLISHED` |
| BR-03 | Mỗi sự kiện có từ 1 đến 10 loại vé, mỗi loại từ 1 đến 100.000 vé, giá từ 1.000 đồng. | `VALIDATION_FAILED` |
| BR-04 | Chỉ đặt được từ lúc mở bán tới trước giờ diễn. | `SALES_CLOSED` |
| BR-05 | Tổng số vé đang giữ và đã bán không vượt quá số lượng. | `SOLD_OUT` |
| BR-06 | Mỗi người giữ hoặc mua tối đa 4 vé cho một sự kiện. | `TICKET_LIMIT_REACHED` |
| BR-07 | Đơn chưa trả tiền hết hạn sau 10 phút, vé trở về tồn. | |
| BR-08 | Gửi lại cùng một `Idempotency-Key` thì nhận lại đơn cũ. Cùng khóa mà khác nội dung thì bị từ chối. | `IDEMPOTENCY_KEY_REUSED` |
| BR-09 | Chỉ đơn `PENDING` mới trả tiền hoặc hủy được. | `ORDER_CLOSED` |
| BR-10 | Thông báo từ cổng thanh toán phải có chữ ký đúng. Một thông báo gửi nhiều lần chỉ có tác dụng một lần. | HTTP 401 |
| BR-11 | Tiền về sau khi đơn đã hết hạn hoặc đã hủy thì được hoàn lại, đúng một lần. | |
| BR-12 | Mỗi đơn đã trả tiền có đúng số vé đã mua, mỗi vé một mã riêng. | |
| BR-13 | Người mua chỉ thấy đơn và vé của mình. Đơn của người khác được trả lời như không tồn tại. | `ORDER_NOT_FOUND` |
| BR-14 | Số tiền trong thông báo phải khớp với đơn. | `PAYMENT_MISMATCH` |

Khi đặt vé, hệ thống kiểm tra theo thứ tự: BR-08, loại vé tồn tại, BR-04, BR-06, BR-05.

## Đặc tả use case

### UC-01 Tạo và công bố sự kiện

- **Tác nhân:** Ban tổ chức
- **Luồng chính:** Nhập tên, địa điểm, giờ diễn, giờ mở bán, các loại vé. Xem lại rồi công bố.
- **Luồng phụ:** Sau khi công bố, sửa tên hoặc địa điểm. Người xem thấy thay đổi ngay.

### UC-02 Tìm và xem sự kiện

- **Tác nhân:** Mọi người, không cần đăng nhập
- **Luồng chính:** Tìm theo tên hoặc địa điểm, có dấu hay không dấu đều được. Mở một sự kiện để xem loại vé và số vé còn lại.

### UC-03 Đặt vé

- **Tác nhân:** Người mua
- **Luồng chính:** Chọn loại vé và số lượng. Hệ thống giữ chỗ và trả lời ngay, kèm giờ hết hạn.
- **Luồng lỗi:** Hết vé thì báo `SOLD_OUT`. Vé có thể trở lại khi đơn của người khác hết hạn.

### UC-04 Trả tiền

- **Tác nhân:** Người mua, cổng thanh toán
- **Luồng chính:** Người mua nhận đường dẫn tới trang thanh toán. Cổng thanh toán thông báo kết quả. Đơn chuyển sang `PAID` và vé được phát.
- **Luồng lỗi:** Cổng thanh toán không trả lời thì báo `PAYMENT_UNAVAILABLE`, đơn vẫn được giữ.

### UC-05 Hủy đơn

- **Tác nhân:** Người mua
- **Kết quả:** Đơn `PENDING` chuyển sang `CANCELLED`, vé trở về tồn.

### UC-06 Đơn hết hạn

- **Tác nhân:** Hệ thống
- **Luồng chính:** Đơn `PENDING` quá hạn chuyển sang `EXPIRED`, vé trở về tồn.

### UC-07 Hoàn tiền

- **Tác nhân:** Hệ thống
- **Luồng chính:** Tiền về cho đơn đã đóng thì đơn chuyển sang `REFUND_DUE`. Khi cổng thanh toán hoàn xong thì thành `REFUNDED`.

### UC-08 Xem đơn và vé

- **Tác nhân:** Người mua
- **Luồng chính:** Xem các đơn của mình, mới nhất trước. Mở một đơn đã trả tiền để lấy mã vé.

## Tiêu chí nghiệm thu

- **AC-01:** Cho loại vé có 50 vé, khi 200 người cùng đặt 1 vé, thì đúng 50 người nhận 201, còn lại nhận 409 `SOLD_OUT`, tồn bằng 0.
- **AC-02:** Cho người mua chưa có vé, khi họ gửi song song hai đơn 3 vé, thì chỉ một đơn thành công.
- **AC-03:** Khi gửi hai lần cùng `Idempotency-Key`, thì nhận cùng một đơn và tồn chỉ giảm một lần.
- **AC-04:** Cho đơn chưa trả tiền sau 10 phút, khi việc nền chạy ở hai server cùng lúc, thì đơn thành `EXPIRED` và tồn tăng đúng một lần.
- **AC-05:** Khi cổng thanh toán gửi một thông báo thành công hai lần, thì đơn thành `PAID` và số vé được phát bằng số đã mua.
- **AC-06:** Khi chữ ký sai, thì nhận 401 và đơn không đổi.
- **AC-07:** Cho đơn đã hết hạn, khi tiền về, thì đơn thành `REFUNDED` và cổng thanh toán nhận đúng một lệnh hoàn.
- **AC-08:** Cho sự kiện vừa đổi địa điểm, khi xem lại, thì thấy địa điểm mới.
- **AC-09:** Khi Redis ngừng chạy, thì trang sự kiện vẫn trả lời.
- **AC-10:** Khi Kafka ngừng chạy, thì vẫn đặt vé và nhận thông báo thanh toán được. Khi Kafka chạy lại, vé được phát.
- **AC-11:** Khi cổng thanh toán lỗi liên tục, thì hệ thống ngừng gọi nó một lúc và trả 503 ngay.
- **AC-12:** Cho người mua B, khi xem đơn của người mua A, thì nhận 404.
- **AC-13:** Khi tìm `ha noi`, thì thấy sự kiện ở `Hà Nội`.

## Yêu cầu phi chức năng

- Với 200 request đọc và 50 request đặt vé mỗi giây trên một máy: 95% request đọc dưới 100 ms, 95% request đặt dưới 300 ms, không có lỗi 5xx.
- Mỗi request và mọi message do nó sinh ra có chung một trace id trong log.
- Log không chứa token, chữ ký hay đường dẫn thanh toán.
- Chạy được nhiều bản cùng lúc.
- Lỗi nghiệp vụ trả về theo Problem Details (RFC 9457).
