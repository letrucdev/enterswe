## Bối cảnh

Một công ty giao hàng nội thành chạy mọi thứ trong một ứng dụng: đặt đơn, ví tiền, tìm tài xế, theo dõi đơn. Ba nhóm cùng sửa một mã nguồn và cùng đọc ghi một bảng `delivery`. Tháng trước, một câu truy vấn của trang theo dõi làm nghẽn database, và khách không đặt được đơn suốt 40 phút.

Ứng dụng đang có khách dùng cả ngày. Không có khung giờ nào được phép dừng.

## Mục tiêu

- Tách việc tìm tài xế và việc theo dõi đơn thành service riêng, mỗi service một database.
- Khách không thấy lỗi nào trong suốt quá trình tách.
- Mỗi đơn đã trả tiền kết thúc bằng giao xong hoặc được hoàn tiền.
- Một service hỏng hoặc chậm thì những việc không cần nó vẫn chạy.

## Ngoài phạm vi

- Nạp tiền qua ngân hàng. Nhân viên vận hành nạp ví.
- Tính phí theo quãng đường. Mỗi khu vực một mức phí.
- Bản đồ, tối ưu tuyến đường, một tài xế nhiều đơn.
- Tách ví khỏi đặt đơn.

## Thuật ngữ

| Thuật ngữ | Tên trong code | Nghĩa |
|---|---|---|
| Đơn giao | `Delivery` | Một món hàng đi từ nơi lấy tới nơi giao. |
| Mã theo dõi | `code` | Chuỗi ngẫu nhiên, ai có mã thì xem được trạng thái. |
| Ví | `Wallet` | Tiền trả trước của khách. |
| Khu vực | `zone` | Tài xế chỉ nhận đơn trong khu vực đang trực. |
| Tài xế | `Courier` | Người giao, mỗi lúc một đơn. |
| Việc | `Job` | Đơn giao dưới góc nhìn của bên điều phối. |
| Bàn giao | `Handover` | Chuyển quyền điều phối từ ứng dụng cũ sang service mới. |

## Quy tắc nghiệp vụ

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-01 | Đặt đơn thì trừ phí khỏi ví ngay. Ví không bao giờ âm. | `INSUFFICIENT_BALANCE` |
| BR-02 | Gửi lại cùng một `Idempotency-Key` thì nhận lại đơn cũ, không trừ tiền lần nữa. | |
| BR-03 | Chỉ phục vụ những khu vực có trong bảng phí. | `ZONE_NOT_SERVED` |
| BR-04 | Đơn chờ lâu nhất được giao cho tài xế đang trực, rảnh, cùng khu vực. | |
| BR-05 | Mỗi tài xế giữ tối đa một đơn. | |
| BR-06 | Sau 5 phút không có tài xế thì đơn bị hủy và hoàn tiền. | |
| BR-07 | Khách hủy được cho tới khi tài xế lấy hàng. | `DELIVERY_CLOSED` |
| BR-08 | Mỗi đơn bị hủy được hoàn đúng một lần, đủ số tiền đã trừ. | |
| BR-09 | Tài xế lấy hàng rồi mới giao được. | `NO_SUCH_JOB` |
| BR-10 | Tài xế đang giữ đơn thì chưa nghỉ được. | `JOB_IN_PROGRESS` |
| BR-11 | Khách chỉ thấy đơn của mình. | `DELIVERY_NOT_FOUND` |
| BR-12 | Trang theo dõi không cần đăng nhập, không lộ địa chỉ, tên khách và số tiền. | `TRACKING_NOT_FOUND` |
| BR-13 | Vị trí tài xế chỉ hiện khi đơn đang được giao. | |

## Đặc tả use case

### UC-01 Đặt đơn

- **Tác nhân:** Khách
- **Luồng chính:** Nhập khu vực, nơi lấy, nơi giao. Hệ thống trừ ví và trả về mã theo dõi ngay, không đợi tìm tài xế.

### UC-02 Hủy đơn

- **Tác nhân:** Khách
- **Luồng chính:** Đơn chuyển sang `CANCELLING`. Bên điều phối nhả tài xế, đơn thành `CANCELLED` và tiền về ví.
- **Luồng phụ:** Tài xế vừa lấy hàng trước đó một chút. Đơn tiếp tục, thành `PICKED_UP`.

### UC-03 Trực và giao hàng

- **Tác nhân:** Tài xế
- **Luồng chính:** Bật trực ở một khu vực, gửi vị trí, nhận đơn, lấy hàng, giao hàng.

### UC-04 Theo dõi đơn

- **Tác nhân:** Người có mã
- **Luồng chính:** Xem trạng thái, các mốc giờ, vị trí tài xế.
- **Luồng phụ:** Không lấy được vị trí thì vẫn trả các phần còn lại và ghi rõ vị trí đang không có.

### UC-05 Không tìm được tài xế

- **Tác nhân:** Hệ thống
- **Luồng chính:** Sau 5 phút, hệ thống hủy đơn và hoàn tiền.

### UC-06 Bàn giao điều phối

- **Tác nhân:** Nhân viên vận hành
- **Luồng chính:** Ra lệnh bàn giao. Từ thời điểm đó service mới tìm tài xế. Tài xế đang giao dở tiếp tục đơn của mình.

## Tiêu chí nghiệm thu

- **AC-01:** Cho ví 100.000, khi gửi song song 10 đơn giá 20.000, thì đúng 5 đơn được tạo và ví bằng 0.
- **AC-02:** Cho đơn không có tài xế sau 5 phút, thì đơn thành `CANCELLED` và ví nhận lại đúng số tiền, đúng một lần.
- **AC-03:** Cho 2 tài xế và 5 đơn cùng khu vực, khi hai bản điều phối chạy cùng lúc, thì mỗi tài xế có đúng một đơn.
- **AC-04:** Khi khách hủy cùng lúc tài xế lấy hàng, thì chỉ một trong hai kết quả xảy ra: đơn đi tiếp và không hoàn tiền, hoặc đơn hủy và có hoàn tiền.
- **AC-05:** Khi một message tới hai lần hoặc tới muộn, thì trạng thái cuối vẫn đúng.
- **AC-06:** Khi dispatch-service ngừng, thì vẫn đặt đơn và theo dõi đơn được. Khi nó chạy lại, đơn được giao cho tài xế.
- **AC-07:** Khi dispatch-service trả lời chậm 2 giây, thì trang theo dõi vẫn trả lời dưới 500 ms, không kèm vị trí.
- **AC-08:** Trong suốt các bước chuyển từ ứng dụng cũ sang ba service, khi khách liên tục đặt và theo dõi đơn, thì không có request nào của khách bị lỗi và không đơn nào bị mất.
- **AC-09:** Sau khi chuyển xong, tổng tiền trong ví cộng phí của các đơn chưa hủy bằng tổng tiền đã nạp.
- **AC-10:** Khi một service đổi message làm hỏng bên nhận, thì build của bên gửi thất bại.
- **AC-11:** Token của người dùng không gọi được API nội bộ giữa các service.
- **AC-12:** Khi dừng một bản của service đang có tải, thì những request đang xử lý vẫn có câu trả lời.

## Mục tiêu dịch vụ (SLO)

Tính trên 28 ngày, đo tại từng service.

| Việc | Thành công | Nhanh |
|---|---|---|
| Đặt đơn | 99,9% không lỗi 5xx | 99% dưới 500 ms |
| Theo dõi đơn | 99,9% không lỗi 5xx | 99% dưới 300 ms |
| Trạng thái mới tới trang theo dõi | | 99% trong 5 giây |

## Yêu cầu phi chức năng

- Mỗi service chạy được nhiều bản và không giữ trạng thái trong bộ nhớ.
- Mọi thay đổi schema chạy được cùng lúc với phiên bản ứng dụng liền trước.
- Mỗi request và mọi message do nó sinh ra có chung một trace id.
- Log không chứa token, địa chỉ hay mã theo dõi.
