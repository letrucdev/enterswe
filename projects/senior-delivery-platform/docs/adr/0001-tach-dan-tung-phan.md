# 0001. Tách dần từng phần thay vì viết lại

- Trạng thái: chấp nhận
- Ngày: 2027-01-04

## Bối cảnh

Ba nhóm cùng sửa một ứng dụng. Trang theo dõi có lượng đọc gấp hàng chục lần lượng đặt đơn và đã từng làm nghẽn database chung. Việc tìm tài xế thay đổi mỗi tuần, còn phần đặt đơn vài tháng mới đổi một lần. Hệ thống không có khung giờ nào được dừng.

## Các lựa chọn

1. **Giữ nguyên, chia module bên trong.** Rẻ nhất và giải quyết được việc sửa chồng lên nhau. Không giải quyết được việc trang theo dõi làm nghẽn database của phần đặt đơn.
2. **Viết lại thành nhiều service rồi chuyển một lần.** Phải làm lại mọi tính năng trước khi thấy lợi ích đầu tiên, và ngày chuyển là một ngày rủi ro rất lớn.
3. **Tách dần từng phần.** Mỗi bước nhỏ, có lợi ích riêng và phần lớn quay lui được. Phải nuôi thêm phần code chuyển tiếp trong vài tháng.

## Quyết định

Chúng ta tách dần. Phần theo dõi đi trước vì nó chỉ đọc, sai thì không mất tiền, và nó là nguyên nhân của sự cố. Phần điều phối đi sau. Phần đặt đơn và ví ở lại, trở thành `order-service`.

## Hệ quả

- Trong lúc chuyển, một số logic tồn tại ở hai nơi. Phần cũ gom vào package `legacy` để xóa được một lần.
- Phải vận hành Kafka, gateway và ba database. Nếu công ty chỉ có một nhóm thì lựa chọn 1 tốt hơn.
- Dữ liệu ở trang theo dõi trễ vài giây so với đơn hàng.
