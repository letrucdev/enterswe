## Công nghệ

| Phần | Lựa chọn | Lý do |
|---|---|---|
| Ngôn ngữ | TypeScript 6.0 trên Node.js 26 LTS | Bắt lỗi kiểu trước khi chạy |
| Framework | Express 5 | Nhỏ, thấy rõ request đi qua đâu, tự chuyển lỗi của hàm async |
| Truy cập dữ liệu | TypeORM 1.1 | Có khóa dòng và transaction, dùng tiếp được với NestJS |
| Database | PostgreSQL 17 | Có partial unique index, cần cho BR-06 |
| Quản lý schema | Migration của TypeORM, SQL viết tay | Schema có lịch sử, chạy giống nhau ở mọi máy |
| Kiểm tra đầu vào | Zod 4 | Một khai báo cho cả kiểu và quy tắc |
| Kiểm thử | Vitest, Supertest | Chạy được TypeScript, gọi API không cần mở cổng cố định |

## Quyết định thiết kế

**D-01. Không lưu số bản còn lại.** Giá trị này tính được từ tổng số bản trừ số phiếu đang mở. Lưu thêm một cột sẽ tạo ra hai nguồn dữ liệu có thể lệch nhau. Đổi lại, mỗi lần đọc phải đếm phiếu, nên có index `ix_loan_open_book`.

**D-02. Khóa dòng khi mượn sách.** Node.js chạy JavaScript trên một luồng, nhưng hai request vẫn xen kẽ nhau ở mỗi `await`. Service khóa dòng `member` rồi dòng `book` bằng `SELECT ... FOR UPDATE`, luôn theo thứ tự đó để không deadlock.

**D-03. Database giữ lớp bảo vệ cuối.** Unique constraint cho ISBN, email và phiếu đang mở vẫn đúng kể cả khi code có lỗi. Vi phạm được đổi thành 409 với mã `DATA_CONFLICT`.

**D-04. Service trả về DTO.** Entity không đi ra khỏi service, nên đổi tên cột không làm đổi API.

**D-05. Lấy giờ qua `Clock`.** Test có thể cố định thời gian để kiểm tra hạn trả.

**D-06. Tham số nằm trong cấu hình.** Số phiếu tối đa và số ngày mượn đọc từ biến môi trường. Giá trị sai thì ứng dụng không khởi động.

**D-07. Migration viết bằng tay.** Lệnh tự sinh của TypeORM bỏ qua thay đổi trong nội dung `CHECK` và điều kiện của index khi tên giữ nguyên.

**D-08. `BIGINT` đọc thành số.** Mặc định driver trả về chuỗi. Mã trong hệ thống này nhỏ hơn 2^53 rất nhiều, và hợp đồng API khai báo số nguyên.

## Điều chưa giải quyết

- Gọi sai phương thức (ví dụ `DELETE /api/books/1`) trả về 404 theo mặc định của Express, chưa phải 405.
- Tìm kiếm phải quét cả bảng `book` vì từ khóa có thể nằm giữa tên. Chấp nhận được với vài nghìn đầu sách. Level Middle sẽ học cách xử lý.
- Ứng dụng tự chạy migration lúc khởi động. Cách này ổn khi chỉ có một bản chạy. Nhiều bản khởi động cùng lúc có thể tranh nhau.
