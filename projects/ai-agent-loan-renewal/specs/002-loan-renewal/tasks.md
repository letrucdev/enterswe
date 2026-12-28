Làm theo thứ tự. Mỗi task kết thúc bằng một lần chạy test và một commit.

- [ ] **T-15** Migration thêm số lần gia hạn vào bảng `loan`, và trường tương ứng trong `Loan`. (BR-14, AC-13)
- [ ] **T-16** `LoanTest`: hạn mới và số lần gia hạn. (BR-15)
- [ ] **T-17** `LoanServiceTest` cho từng quy tắc, viết trước khi có code và nhìn nó thất bại. (BR-11 đến BR-14)
- [ ] **T-18** `LoanService.renew` cho đến khi T-17 đạt. (UC-07)
- [ ] **T-19** `POST /api/loans/{id}/renew`, thêm `renewalCount` vào response, cập nhật `openapi.yaml`. (UC-07)
- [ ] **T-20** `LibraryFlowIT`: gia hạn với PostgreSQL thật, gồm trường hợp hai request song song. (AC-09, AC-10, AC-12)
- [ ] **T-21** Điền bảng nghiệm thu AC-09 đến AC-13.
