# 0002. order-service điều khiển saga

- Trạng thái: chấp nhận
- Ngày: 2027-01-11

## Bối cảnh

Đặt đơn trừ tiền ở một database, tìm tài xế ở một database khác. Không có transaction chung. Khi không có tài xế thì phải hoàn tiền. Khi khách hủy, tài xế có thể vừa lấy hàng.

## Các lựa chọn

1. **Choreography.** Mỗi service nghe sự kiện của nhau và tự quyết định bước tiếp theo. Ít phụ thuộc, nhưng luật "sau 5 phút thì hoàn tiền" không nằm trọn ở đâu cả.
2. **Orchestration.** Một service giữ trạng thái của cả quá trình, gửi lệnh và nghe kết quả.
3. **Dùng một workflow engine.** Hợp khi có hàng chục quy trình dài. Ở đây chỉ có một quy trình với ba bước.

## Quyết định

Chúng ta chọn orchestration và đặt nó trong `order-service`, vì service này giữ tiền. Trạng thái của saga chính là trạng thái của đơn.

## Hệ quả

- Đọc một class là hiểu cả quá trình.
- `dispatch-service` không tự bỏ cuộc: nó tìm tài xế cho tới khi được lệnh dừng. Thời hạn 5 phút chỉ nằm ở một nơi.
- Khi `dispatch-service` ngừng, đơn quá hạn đợi ở `CANCELLING` cho tới khi nó trả lời. Chúng ta chọn hoàn tiền chậm thay vì hoàn tiền cho một đơn đang được giao.
