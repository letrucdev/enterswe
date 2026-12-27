# 0003. Bàn giao điều phối trong một transaction

- Trạng thái: chấp nhận
- Ngày: 2027-01-18

## Bối cảnh

Khi đổi người điều phối, có đơn đang chờ và có tài xế đang giao dở. Nhiều bản của `order-service` chạy cùng lúc, nên một cờ trong file cấu hình sẽ có lúc bật ở bản này mà tắt ở bản kia. Khi đó hai bên cùng giao một đơn.

## Các lựa chọn

1. **Cờ trong cấu hình, triển khai lại.** Có khoảng thời gian hai cách chạy song song.
2. **Ghi vào cả hai nơi rồi so sánh.** An toàn khi chỉ là dữ liệu. Ở đây hai bên cùng ra quyết định nên sẽ ra hai quyết định khác nhau.
3. **Cờ trong database, đổi cùng transaction với việc bàn giao dữ liệu.**

## Quyết định

Chúng ta giữ cờ trong bảng `dispatch_owner`. Mọi thao tác điều phối cũ khóa dòng này ở chế độ chia sẻ. Lệnh bàn giao khóa độc quyền, đổi cờ, rồi ghi toàn bộ tài xế và đơn đang chờ vào outbox. Tất cả nằm trong một transaction.

## Hệ quả

- Tại mỗi thời điểm có đúng một người điều phối, kể cả khi có nhiều bản đang chạy.
- Các thao tác của tài xế đợi vài chục mili giây trong lúc bàn giao.
- Sau khi commit thì không quay lui bằng cách đổi cờ được nữa, vì dữ liệu mới nằm ở `dispatch-service`. Hãy diễn tập trên bản sao dữ liệu thật trước.
