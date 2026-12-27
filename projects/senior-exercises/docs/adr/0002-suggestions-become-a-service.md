# 2. Gợi ý món là một service riêng

Ngày: 2026-11-16. Trạng thái: chấp nhận.

## Bối cảnh

Đội dữ liệu viết phần gợi ý món bằng Python và thay mô hình mỗi ngày. Ứng dụng bán hàng viết bằng Java, triển khai hai tuần một lần. Thiếu gợi ý thì khách vẫn mua được.

## Quyết định

Gợi ý món là một service của đội dữ liệu, có REST API. Ứng dụng bán hàng gọi nó với deadline 150 ms. Quá hạn hoặc lỗi thì hiện năm món bán chạy, lấy từ bảng của chính ứng dụng.

## Đã cân nhắc

- **Viết lại bằng Java trong ứng dụng.** Đội dữ liệu phải chờ lịch triển khai của đội khác, đúng điều đang làm họ chậm.
- **Tính trước mỗi đêm và ghi vào một bảng.** Đơn giản hơn nhiều, và đủ tốt nếu gợi ý không cần biết giỏ hàng hiện tại. Yêu cầu là phải biết.

## Hệ quả

- Hai đội triển khai độc lập.
- Có thêm một lời gọi qua mạng trên trang bán hàng, nên phải có deadline, circuit breaker và câu trả lời thay thế.
- Giỏ hàng đi sang service khác. Chỉ gửi mã món, không gửi mã khách.

## Khi nào xem lại

Số liệu sau ba tháng cho thấy gợi ý theo giỏ hàng không bán được nhiều hơn danh sách bán chạy.
