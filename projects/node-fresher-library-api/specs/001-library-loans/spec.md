## Bối cảnh

Một thư viện nhỏ đang ghi phiếu mượn bằng sổ giấy. Thủ thư không biết ngay cuốn nào còn trên kệ và ai đang giữ sách quá hạn. Hệ thống mới là một REST API nội bộ, thay cho cuốn sổ đó.

## Mục tiêu

- Thủ thư biết số bản còn lại của một đầu sách ngay khi tìm.
- Mọi lần mượn và trả đều được ghi lại, không sửa tay được.
- Các quy định mượn sách được hệ thống kiểm tra, không dựa vào trí nhớ.

## Ngoài phạm vi

- Đăng nhập và phân quyền. API chỉ chạy trong mạng nội bộ. Dự án Junior sẽ học phần này.
- Phạt tiền, đặt trước sách, gửi email nhắc hạn.
- Giao diện người dùng.
- Theo dõi từng bản sách riêng lẻ (mã vạch của từng cuốn). Hệ thống chỉ đếm số bản.

## Thuật ngữ

| Thuật ngữ | Tên trong code | Nghĩa |
|---|---|---|
| Đầu sách | `Book` | Một tựa sách, xác định bằng ISBN. Có thể có nhiều bản. |
| Bản sách | `totalCopies` | Số cuốn vật lý của một đầu sách. |
| Bạn đọc | `Member` | Người được mượn sách. |
| Phiếu mượn | `Loan` | Một bạn đọc mượn một bản của một đầu sách. |
| Phiếu đang mở | `returnedAt` rỗng | Sách chưa được trả. |
| Quá hạn | `overdue` | Phiếu đang mở và đã qua thời điểm `dueAt`. |

## Quy tắc nghiệp vụ

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-01 | ISBN gồm đúng 13 chữ số và không trùng. | `VALIDATION_FAILED`, `ISBN_EXISTS` |
| BR-02 | Tổng số bản từ 1 đến 1000 và không nhỏ hơn số bản đang cho mượn. | `VALIDATION_FAILED`, `COPIES_BELOW_BORROWED` |
| BR-03 | Bạn đọc bị khóa không được mượn. | `MEMBER_LOCKED` |
| BR-04 | Mỗi bạn đọc có tối đa 3 phiếu đang mở. | `LOAN_LIMIT_REACHED` |
| BR-05 | Chỉ cho mượn khi còn ít nhất một bản. | `BOOK_UNAVAILABLE` |
| BR-06 | Một bạn đọc không giữ hai bản của cùng một đầu sách. | `BOOK_ALREADY_BORROWED` |
| BR-07 | Hạn trả là đúng 14 ngày (14 x 24 giờ) sau thời điểm mượn. | |
| BR-08 | Một phiếu chỉ được trả một lần. | `LOAN_ALREADY_RETURNED` |
| BR-09 | Bạn đọc còn sách quá hạn không được mượn thêm. | `MEMBER_HAS_OVERDUE` |
| BR-10 | Email của bạn đọc không trùng, không phân biệt hoa thường. | `EMAIL_EXISTS` |

Khi mượn sách, hệ thống kiểm tra theo thứ tự: bạn đọc tồn tại, sách tồn tại, BR-03, BR-09, BR-04, BR-06, BR-05. Lỗi đầu tiên gặp phải là lỗi được trả về.

## Đặc tả use case

### UC-01 Quản lý đầu sách

- **Tác nhân:** Thủ thư
- **Luồng chính:** Thủ thư nhập ISBN, tên, tác giả, số bản. Hệ thống kiểm tra BR-01, BR-02, lưu và trả về mã sách.
- **Luồng phụ:** Sửa một đầu sách đã có. Hệ thống kiểm tra thêm BR-02 với số bản đang cho mượn.
- **Kết quả:** Đầu sách tìm được ngay sau khi lưu.

### UC-02 Tìm sách

- **Tác nhân:** Thủ thư
- **Luồng chính:** Thủ thư nhập từ khóa. Hệ thống trả về các đầu sách có tên hoặc tác giả chứa từ khóa, kèm số bản còn lại, sắp theo tên, có phân trang.
- **Luồng phụ:** Từ khóa rỗng thì trả về tất cả.

### UC-03 Quản lý bạn đọc

- **Tác nhân:** Thủ thư
- **Luồng chính:** Thủ thư nhập họ tên, email. Hệ thống kiểm tra BR-10 và tạo bạn đọc ở trạng thái `ACTIVE`.
- **Luồng phụ:** Khóa hoặc mở khóa bạn đọc. Các phiếu đang mở giữ nguyên.

### UC-04 Mượn sách

- **Tác nhân:** Thủ thư
- **Điều kiện trước:** Đầu sách và bạn đọc đã có trong hệ thống.
- **Luồng chính:** Thủ thư gửi mã bạn đọc và mã sách. Hệ thống kiểm tra các quy tắc theo thứ tự đã nêu, tạo phiếu mượn, tính hạn trả theo BR-07.
- **Luồng lỗi:** Vi phạm một quy tắc thì không tạo phiếu và trả về mã lỗi tương ứng.
- **Kết quả:** Số bản còn lại của đầu sách giảm một.

### UC-05 Trả sách

- **Tác nhân:** Thủ thư
- **Luồng chính:** Thủ thư gửi mã phiếu. Hệ thống ghi thời điểm trả.
- **Luồng lỗi:** Phiếu đã trả thì báo lỗi theo BR-08.
- **Kết quả:** Số bản còn lại tăng một.

### UC-06 Xem phiếu mượn

- **Tác nhân:** Thủ thư
- **Luồng chính:** Thủ thư lọc theo bạn đọc, hoặc chỉ xem phiếu quá hạn. Phiếu mới nhất đứng đầu, có phân trang.

## Tiêu chí nghiệm thu

- **AC-01:** Cho đầu sách có 1 bản, khi một bạn đọc mượn, thì số bản còn lại là 0 và phiếu có hạn trả sau 14 ngày.
- **AC-02:** Cho đầu sách còn 0 bản, khi bạn đọc khác mượn, thì trả về 409 với mã `BOOK_UNAVAILABLE` và không có phiếu mới.
- **AC-03:** Cho bạn đọc đang giữ 3 cuốn trong hạn, khi mượn cuốn thứ tư, thì trả về 409 với mã `LOAN_LIMIT_REACHED`.
- **AC-04:** Cho bạn đọc có một phiếu quá hạn, khi mượn thêm, thì trả về 409 với mã `MEMBER_HAS_OVERDUE`.
- **AC-05:** Cho phiếu đang mở, khi trả sách, thì số bản còn lại tăng một. Trả lần nữa thì nhận 409 với mã `LOAN_ALREADY_RETURNED`.
- **AC-06:** Cho đầu sách còn đúng 1 bản, khi hai bạn đọc mượn cùng lúc, thì chỉ một người thành công.
- **AC-07:** Khi tạo sách với ISBN 3 chữ số và tên rỗng, thì trả về 400, trường `errors` nêu cả hai lỗi.
- **AC-08:** Khi lọc phiếu quá hạn, thì phiếu đã trả không xuất hiện dù trả muộn.

## Yêu cầu phi chức năng

- Thời gian lưu theo UTC, trả về dạng ISO 8601.
- Mỗi trang tối đa 50 phần tử.
- Danh sách sách không được sinh một câu SQL cho mỗi dòng (N+1).
- Lỗi trả về theo định dạng Problem Details (RFC 9457).
