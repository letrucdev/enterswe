# 1. Báo cáo doanh thu nằm trong ứng dụng, có bảng riêng

Ngày: 2026-10-05. Trạng thái: chấp nhận.

## Bối cảnh

Chủ quán muốn xem doanh thu theo ngày. Câu query hiện nay quét bảng hóa đơn, mất 4 giây và làm chậm việc bán hàng vào giờ cao điểm. Một đội ba người lo toàn bộ ứng dụng. Số liệu chậm vài giây không sao.

## Quyết định

Module `report` nằm trong ứng dụng hiện có. Nó nghe event `SaleClosed` và cộng dồn vào bảng `daily_revenue` của riêng nó. Nó không đọc bảng hóa đơn.

## Đã cân nhắc

- **Tách thành một service.** Thêm một thứ phải deploy và theo dõi cho ba người. Không ai cần deploy báo cáo riêng.
- **Query trên bản sao chỉ đọc.** Hết làm chậm việc bán hàng, nhưng vẫn mất 4 giây và báo cáo dính vào cấu trúc bảng hóa đơn.

## Hệ quả

- Báo cáo đọc một dòng cho mỗi ngày.
- Hóa đơn sửa sau khi đóng phải phát thêm event, nếu không số liệu lệch.
- Sau này tách ra được, vì module chỉ biết một event. `ArchitectureTest` giữ điều đó.

## Khi nào xem lại

Có đội riêng lo báo cáo, hoặc báo cáo cần lịch deploy khác với việc bán hàng.
