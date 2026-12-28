Làm theo thứ tự. Mỗi task kết thúc bằng một lần chạy test và một commit.

### Giai đoạn 1: Khung dự án

- [ ] **T-01** Chạy `docker compose up -d`, kiểm tra kết nối PostgreSQL.
- [ ] **T-02** Tạo dự án TypeScript, Vitest, ESLint. `npm run verify` chạy được với một test.
- [ ] **T-03** Viết migration tạo ba bảng theo ERD và `data-source.ts`. Chạy ứng dụng, kiểm tra ba bảng đã được tạo.

### Giai đoạn 2: Sách và bạn đọc

- [ ] **T-04** `ERROR_CODES`, `BusinessError`, `errorHandler`.
- [ ] **T-05** Entity `Book`, `BookRequest`, `BookService.create`, `POST /api/books`. (UC-01, BR-01, AC-07)
- [ ] **T-06** `GET /api/books/:id` và `PUT /api/books/:id`. (UC-01, BR-02)
- [ ] **T-07** Entity `Member`, tạo bạn đọc, xem, đổi trạng thái. (UC-03, BR-10)

### Giai đoạn 3: Mượn và trả

- [ ] **T-08** Entity `Loan` và test: hạn trả, quá hạn, trả hai lần. (BR-07, BR-08)
- [ ] **T-09** Test cho từng quy tắc mượn sách, viết trước khi có code và nhìn nó thất bại. (BR-03 đến BR-06, BR-09)
- [ ] **T-10** `LoanService.borrow` và `POST /api/loans` cho đến khi T-09 đạt. (UC-04, AC-01 đến AC-04)
- [ ] **T-11** `LoanService.returnBook` và `POST /api/loans/:id/return`. (UC-05, AC-05)

### Giai đoạn 4: Tra cứu

- [ ] **T-12** `GET /api/books` có số bản còn lại, không sinh một câu SQL cho mỗi sách. (UC-02)
- [ ] **T-13** `GET /api/loans` lọc theo bạn đọc và quá hạn. (UC-06, AC-08)

### Giai đoạn 5: Kiểm chứng

- [ ] **T-14** Test hai request cùng tranh bản cuối. Bỏ khóa thì test phải thất bại. (AC-06)
- [ ] **T-15** Đi hết bảng nghiệm thu, đối chiếu với source mẫu.
