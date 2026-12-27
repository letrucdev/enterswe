## Công nghệ

| Phần | Lựa chọn | Lý do |
|---|---|---|
| Nền | Java 21, Spring Boot 4.2.1, PostgreSQL 17, Flyway | Giữ như hai dự án trước |
| Đăng nhập | OIDC, ứng dụng là resource server | Không giữ mật khẩu, đổi nhà cung cấp không phải sửa code |
| Cache | Redis qua Spring Cache | Nhiều server dùng chung một cache |
| Message | Kafka | Giữ thứ tự theo khóa, đọc lại được |
| Kiểm tra module | Spring Modulith | Phụ thuộc sai là test đỏ |
| Ngắt mạch | Resilience4j | Spring Framework có thử lại nhưng chưa có circuit breaker |
| Theo dõi | Micrometer, OpenTelemetry | Có sẵn trong Spring Boot |
| Thử tải | Gatling | Viết kịch bản bằng Java |

## Quyết định thiết kế

**D-01. Một ứng dụng chia module, không phải nhiều service.** Các module `catalog`, `inventory`, `ordering`, `payment`, `ticketing` nằm trong một lần triển khai. Đặt vé cần trừ tồn và tạo đơn trong cùng một transaction, tách service thì mất điều đó.

**D-02. Module phụ thuộc một chiều.** `payment` gọi `ordering` để biết đơn có trả được không. Chiều ngược lại đi bằng message. Mỗi bên tự khai báo phần JSON mình đọc, không dùng chung class.

**D-03. Tồn là một con số được trừ bằng `UPDATE` có điều kiện.** `available >= quantity` nằm trong `WHERE`, nên không cần đọc trước. Câu này chạy sau cùng trong transaction để dòng tồn bị khóa ngắn nhất.

**D-04. Giới hạn 4 vé dùng advisory lock theo người mua.** Luật này đếm trên nhiều dòng nên không constraint nào diễn tả được. Khóa theo người mua chỉ chặn chính họ, không chặn người khác.

**D-05. Transactional outbox tự viết.** Dữ liệu và message ghi trong cùng transaction, một việc nền gửi sang Kafka theo thứ tự. Tài liệu Spring Modulith nói cơ chế có sẵn của họ thiếu các tính năng quan trọng của một outbox. Cần nhiều hơn thì xem Namastack Outbox hoặc Debezium.

**D-06. Consumer nhận trùng là chuyện bình thường.** Mỗi consumer ghi mã message vào `processed_message` trong cùng transaction với việc nó làm.

**D-07. Cache chi tiết sự kiện 10 phút, tồn vé 2 giây.** Chi tiết được xóa khỏi cache sau khi commit. Tồn chỉ để hiển thị nên được phép cũ 2 giây. Quyết định bán luôn dựa vào database. Khi một mục hết hạn giữa lúc đông người, chỉ một request đi hỏi database, những request khác đợi kết quả đó.

**D-08. Gọi cổng thanh toán ngoài transaction.** Cổng thanh toán chậm không được giữ kết nối database.

**D-09. Tiền về muộn thì hoàn, không cố lấy lại vé.** Lấy lại vé có thể thành công hoặc không, và người mua nhận hai kiểu kết quả khó giải thích.

**D-10. Bật virtual thread.** Ứng dụng chủ yếu chờ database và mạng. Số kết nối database vẫn là giới hạn thật.

## Điều chưa giải quyết

- Dòng tồn của một loại vé là điểm nóng: mọi đơn cùng loại vé phải lần lượt. Khi một dòng không đủ nhanh thì chia tồn thành nhiều dòng.
- Dòng cũ trong `outbox_message` và `processed_message` chưa được dọn.
- Khi gửi một lô sang Kafka mà một message ở giữa lỗi, những message sau nó được gửi lại. Consumer có thể thấy thứ tự bị đảo trong lúc đó, nên chúng kiểm tra trạng thái đơn chứ không dựa vào thứ tự.
- Chưa có đối soát hằng ngày với cổng thanh toán.
- Chưa giới hạn tần suất theo người dùng.
