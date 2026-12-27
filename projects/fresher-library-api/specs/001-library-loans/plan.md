## Công nghệ

| Phần | Lựa chọn | Lý do |
|---|---|---|
| Ngôn ngữ | Java 21 | Có record và text block, được Spring Boot 4.2 hỗ trợ |
| Framework | Spring Boot 4.2.1, Spring MVC | Phù hợp REST API đồng bộ, dễ học |
| Truy cập dữ liệu | Spring Data JPA | Giảm code lặp cho CRUD |
| Database | PostgreSQL 17 | Có partial unique index, cần cho BR-06 |
| Quản lý schema | Flyway | Schema có lịch sử, chạy giống nhau ở mọi máy |
| Kiểm thử | JUnit, Mockito, AssertJ, MockMvcTester | Có sẵn trong test starter |

## Quyết định thiết kế

**D-01. Không lưu số bản còn lại.** Giá trị này tính được từ tổng số bản trừ số phiếu đang mở. Lưu thêm một cột sẽ tạo ra hai nguồn dữ liệu có thể lệch nhau. Đổi lại, mỗi lần đọc phải đếm phiếu, nên có index `ix_loan_open_book`.

**D-02. Khóa dòng khi mượn sách.** Đếm rồi mới thêm phiếu là hai bước. Hai request chạy song song có thể cùng thấy còn một bản. Service khóa dòng `member` rồi dòng `book` bằng `SELECT ... FOR UPDATE`, luôn theo thứ tự đó để không deadlock.

**D-03. Database giữ lớp bảo vệ cuối.** Unique constraint cho ISBN, email và phiếu đang mở vẫn đúng kể cả khi code có lỗi. Vi phạm được đổi thành 409 với mã `DATA_CONFLICT`.

**D-04. Service trả về DTO.** `open-in-view` bị tắt, nên quan hệ lazy phải được đọc xong trong transaction. Đổi sang DTO ngay trong service làm điều đó rõ ràng.

**D-05. Lấy giờ qua `Clock`.** Test có thể cố định thời gian để kiểm tra hạn trả.

**D-06. Tham số nằm trong cấu hình.** Số phiếu tối đa và số ngày mượn đọc từ `library.loan`, vì thư viện có thể đổi quy định.

## Điều chưa giải quyết

- Lỗi ở tham số trên URL (ví dụ `size=51`) trả về 400 theo mẫu mặc định của Spring, không có trường `code`.
- Tìm kiếm dùng `LIKE '%từ khóa%'` nên không tận dụng được index. Chấp nhận được với vài nghìn đầu sách. Level Middle sẽ học cách xử lý.
