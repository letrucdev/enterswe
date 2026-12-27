# Postmortem: không đặt món được trong 38 phút

Ngày 2026-11-20. Mức độ: cao. Tình trạng: xong.

**Tóm tắt.** Từ 11:42 tới 12:20, 61% yêu cầu đặt món nhận lỗi 500. Khoảng 1.900 yêu cầu bị ảnh hưởng. Quầy chuyển sang ghi giấy từ 11:55.

**Error budget.** SLO 99,5% trong 28 ngày, khoảng 430.000 yêu cầu, tức được phép hỏng 2.150. Sự cố này dùng hết 88%.

## Diễn biến

| Giờ | Việc |
|---|---|
| 11:40 | Triển khai bản 3.8 |
| 11:42 | Lỗi 500 đầu tiên |
| 11:50 | Cảnh báo `OrdersFailFast` gọi người trực |
| 11:58 | Người trực thấy `CannotGetJdbcConnection`, nghi database và liên hệ đội database |
| 12:12 | Nhận ra lỗi bắt đầu ngay sau lần triển khai |
| 12:18 | Quay lui về 3.7 |
| 12:20 | Hết lỗi |

## Vì sao xảy ra

Bản 3.8 gọi dịch vụ gợi ý món bên trong transaction. Dịch vụ đó trả lời chậm, nên mỗi transaction giữ kết nối 2 giây thay vì 10 mili giây. Connection pool cạn.

- Test không thấy, vì trong test dịch vụ gợi ý trả lời ngay.
- Review không thấy, vì annotation `@Transactional` nằm ở class cha.
- Mất 20 phút mới quay lui, vì runbook không hỏi "vừa triển khai gì không" ở bước đầu tiên.

## Điều làm tốt

Cảnh báo gọi đúng người trong 8 phút. Quay lui mất 2 phút.

## Việc cần làm

| Việc | Loại | Người lo | Hạn |
|---|---|---|---|
| Đưa lời gọi ra ngoài transaction | Sửa lỗi | Đội bán hàng | 2026-11-21 |
| Kiểm tra tự động: không gọi HTTP trong transaction | Ngăn ngừa | Đội bán hàng | 2026-12-04 |
| Test tải với dịch vụ gợi ý chậm 2 giây | Phát hiện | Đội bán hàng | 2026-12-04 |
| Runbook bắt đầu bằng câu hỏi về lần triển khai gần nhất | Giảm thiệt hại | Người trực | 2026-11-24 |
