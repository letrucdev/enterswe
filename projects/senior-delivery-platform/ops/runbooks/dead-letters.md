# Message bị bỏ lại

**Ảnh hưởng:** một đơn có thể dừng giữa chừng.

Database tạm mất thì message không bị bỏ lại, bên nhận thử lại cho tới khi database trở về. Message nằm ở đây vì chính nó không xử lý được.

1. Đọc header `kafka_dlt-exception-message` của message trong topic `...-dlt`.
2. Lỗi do code: sửa, triển khai, rồi gửi lại message vào topic gốc với nguyên các header. Bên nhận bỏ qua message đã xử lý.
3. Lỗi do dữ liệu: sửa đơn bằng API nghiệp vụ, không sửa thẳng trong database.
