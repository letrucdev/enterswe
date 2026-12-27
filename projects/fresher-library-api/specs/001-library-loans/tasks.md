Làm theo thứ tự. Mỗi task kết thúc bằng một lần chạy test và một commit.

### Giai đoạn 1: Khung dự án

- [ ] **T-01** Chạy `docker compose up -d`, kiểm tra kết nối PostgreSQL.
- [ ] **T-02** Viết migration `V1__create_library_tables.sql` theo ERD. Chạy ứng dụng, kiểm tra ba bảng đã được tạo.

### Giai đoạn 2: Sách và bạn đọc

- [ ] **T-03** `ErrorCode`, `BusinessException`, `ApiExceptionHandler`.
- [ ] **T-04** Entity `Book`, `BookRepository`, `BookService.create`, `POST /api/books`. (UC-01, BR-01, AC-07)
- [ ] **T-05** `GET /api/books/{id}` và `PUT /api/books/{id}`. (UC-01, BR-02)
- [ ] **T-06** Entity `Member`, tạo bạn đọc, xem, đổi trạng thái. (UC-03, BR-10)

### Giai đoạn 3: Mượn và trả

- [ ] **T-07** Entity `Loan` và `LoanTest`: hạn trả, quá hạn, trả hai lần. (BR-07, BR-08)
- [ ] **T-08** `LoanServiceTest` cho từng quy tắc, viết trước khi có code và nhìn nó thất bại. (BR-03 đến BR-06, BR-09)
- [ ] **T-09** `LoanService.borrow` và `POST /api/loans` cho đến khi T-08 đạt. (UC-04, AC-01 đến AC-04)
- [ ] **T-10** `LoanService.returnBook` và `POST /api/loans/{id}/return`. (UC-05, AC-05)

### Giai đoạn 4: Tra cứu

- [ ] **T-11** `GET /api/books` có số bản còn lại, dùng một câu truy vấn. (UC-02)
- [ ] **T-12** `GET /api/loans` lọc theo bạn đọc và quá hạn. (UC-06, AC-08)

### Giai đoạn 5: Kiểm chứng

- [ ] **T-13** `LibraryFlowIT` với PostgreSQL thật, gồm trường hợp hai request song song. (AC-06)
- [ ] **T-14** Đi hết bảng nghiệm thu, đối chiếu với source mẫu.
