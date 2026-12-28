## Công nghệ

| Phần | Lựa chọn | Lý do |
|---|---|---|
| Nền | Node.js 26, TypeScript 6, NestJS 12, Express 5 | Giữ như dự án Junior |
| Database | PostgreSQL 17, TypeORM 1.1 | Giữ như dự án Junior |
| Đăng nhập | Keycloak, `@nestjs/authentication` với JWKS | Không giữ mật khẩu. Thư viện kiểm tra chữ ký, issuer, audience cho cả HTTP và Socket.IO |
| Thời gian thực | Socket.IO, Redis adapter | Có sẵn phòng, tự kết nối lại, chuyển tin giữa nhiều server |
| Hẹn giờ | BullMQ trên Redis | Đánh thức đúng giờ, chạy được trên nhiều server |
| Message | Kafka qua `kafkajs` | Giữ thứ tự theo phiên, đọc lại được. `kafkajs` không ra bản mới từ 2023, đổi thư viện thì chỉ sửa module `messaging` |
| Outbox | `@nestjs/outbox` | Ghi sự kiện trong cùng transaction, có relay, inbox và dead letter |
| Gọi cổng thanh toán | `@nestjs/http-client`, `@nestjs/resilience` | Timeout và circuit breaker |
| Giới hạn tần suất | `@nestjs/throttler`, tự viết phần lưu | Bản lưu Redis có sẵn chưa hỗ trợ NestJS 12 |
| Theo dõi | OpenTelemetry, Pino | Trace, metric và log có chung trace id |
| Kiểm thử | Vitest, Testcontainers, k6 | PostgreSQL, Redis, Kafka thật trong Docker |

## Quyết định thiết kế

**D-01. Một ứng dụng chia module.** Phụ thuộc đi một chiều, ESLint báo lỗi khi đi ngược. Module khác chỉ được dùng những gì có trong `index.ts`.

| Module | Được dùng |
|---|---|
| `auction`: phiên, tìm kiếm, soạn và công bố | |
| `payment`: gọi cổng thanh toán, nhận thông báo, hoàn tiền | `auction` |
| `deposit`: tiền cọc | `auction`, `payment` |
| `bidding`: trả giá | `auction`, `deposit` |
| `settlement`: đóng phiên, quyền mua, hủy phiên | `auction`, `payment`, `deposit`, `bidding` |
| `live`: Socket.IO | `auction` |
| `notice`: tin báo | `auction`, `live` |

**D-02. Mọi thay đổi của một phiên đi qua `LockedAuctions.change`.** Hàm này mở transaction, khóa dòng phiên, chạy việc cần làm, rồi lưu phiên và sự kiện. Trả giá, đóng phiên, tiền về và hủy phiên vì vậy luôn lần lượt với nhau. Khóa phiên luôn lấy đầu tiên nên không có deadlock.

**D-03. Giá hiện tại nằm ngay trên dòng phiên.** Đây là dữ liệu lặp lại từ bảng `bid`, trái với 3NF. Đổi lại mỗi lượt trả giá và mỗi lần đọc không phải tìm mức cao nhất. Dòng phiên luôn bị khóa khi trả giá, nên hai nơi không lệch nhau.

**D-04. Giờ lấy từ PostgreSQL, sau khi đã có khóa.** Nhiều server có đồng hồ lệch nhau, database chỉ có một. Hỏi giờ trước khi có khóa thì lượt phải chờ khóa sẽ mang giờ cũ và lọt qua giờ kết thúc.

**D-05. PostgreSQL quyết định, BullMQ chỉ đánh thức.** Trả giá không đụng tới job. Job chạy mà phiên đã được gia hạn thì tự dời tới giờ mới. Mỗi 30 giây có một lượt quét tìm việc đã quá giờ, để bù khi Redis mất dữ liệu.

**D-06. Tiền xử lý trong một transaction, không qua Kafka.** Thông báo thanh toán đổi tiền cọc hoặc quyền mua ngay. Nếu đi qua Kafka, Kafka ngừng năm phút là người đã trả tiền bị mất cọc. Module `payment` không biết tới `deposit` và `settlement`: hai module này tự đăng ký phần xử lý của mình.

**D-07. Kafka mang những việc được phép tới sau.** Topic `auction-state` cho thời gian thực, `auction-events` cho tin báo. Khóa là mã phiên nên mỗi phiên giữ đúng thứ tự.

**D-08. Tin báo dùng inbox, tin thời gian thực thì không.** Tin báo được lưu nên nhận trùng phải bỏ. Tin thời gian thực có `version`, client tự bỏ bản cũ.

**D-09. Gọi cổng thanh toán ngoài transaction.** Cổng thanh toán chậm không được giữ khóa của phiên.

**D-10. Hoàn tiền nhận việc trước, gọi sau.** Một câu `UPDATE` tăng số lần thử và đặt giờ thử kế tiếp, sau đó mới gọi. Server chết giữa chừng thì lần sau gửi lại với cùng `Idempotency-Key`, cổng thanh toán không hoàn hai lần. Mỗi khoản thanh toán có tối đa một khoản hoàn, giữ bằng unique constraint.

**D-11. Cache chi tiết phiên 5 giây, xóa ngay sau khi phiên thay đổi.** Một request đọc bản cũ có thể ghi lại cache ngay sau khi nó bị xóa, nên cần cả hai cách. Trả giá không bao giờ đọc cache.

**D-12. Redis ngừng thì chậm hơn, không dừng.** Cache bỏ qua, giới hạn tần suất đếm trong bộ nhớ từng server, lệnh hẹn giờ không làm request phải đợi, lượt quét vẫn đóng phiên.

**D-13. Cổng thanh toán giả phải được bật rõ ràng.** Ai cũng xác nhận được một khoản tiền ở cổng giả. Thiếu cả địa chỉ cổng thật lẫn `AUCTION_FAKE_PAYMENTS=true` thì ứng dụng không khởi động, và `NODE_ENV=production` không cho dùng cổng giả.

## Điều chưa giải quyết

- Phiên vừa hết giờ mà chưa đóng không nằm trong nhóm nào của trang tìm kiếm. Bình thường dưới 1 giây, khi Redis ngừng thì tối đa khoảng 30 giây.
- `kafkajs` in cảnh báo `TimeoutNegativeWarning` khi khởi động trên Node.js 26. Cảnh báo này không ảnh hưởng tới message.
- Dòng phiên là điểm nóng: mọi lượt trả giá của một phiên phải lần lượt.
- Chưa có đối soát hằng ngày với cổng thanh toán.
- Chưa có API quản lý dead letter của outbox, phải xem trong database.
- Server vừa khởi động mà chưa lấy được khóa công khai của Keycloak thì trả 500 cho request có token, thư viện nghỉ một lúc rồi hỏi lại. Đã có khóa thì Keycloak ngừng cũng không ảnh hưởng.
- Người bị khóa tài khoản ở Keycloak vẫn dùng được access token cũ tới khi hết hạn.
