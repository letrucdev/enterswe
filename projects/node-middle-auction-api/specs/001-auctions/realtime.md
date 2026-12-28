# Kênh thời gian thực

Kênh này chỉ để theo dõi. Mọi thay đổi, kể cả trả giá, đi qua REST API ở `openapi.yaml`.

## Kết nối

- Giao thức Socket.IO 4 tại `http://localhost:8080`, chỉ dùng transport `websocket`.
- Gửi access token ở `auth.token` lúc kết nối. Token thiếu, sai hoặc của ứng dụng khác thì server ngắt kết nối.
- Token hết hạn thì server ngắt kết nối. Client lấy token mới rồi kết nối lại.
- Sau mỗi lần kết nối lại, client phải gửi lại `watch`.

## Client gửi

| Tên | Dữ liệu | Server trả lời |
|---|---|---|
| `watch` | `{ "auctionId": 12 }` | `{ "ok": true, "auction": AuctionState }` hoặc `{ "ok": false, "code": "AUCTION_NOT_FOUND" }` |
| `unwatch` | `{ "auctionId": 12 }` | `{ "ok": true }` |

Mã lỗi của `watch`: `VALIDATION_FAILED`, `AUCTION_NOT_FOUND`, và `WATCH_LIMIT_REACHED` khi một kết nối theo dõi quá 20 phiên.

## Server gửi

| Tên | Dữ liệu | Khi nào |
|---|---|---|
| `auction` | `AuctionState` | Giá, giờ kết thúc hoặc trạng thái của phiên đang theo dõi thay đổi |
| `notice` | `Notice` trong `openapi.yaml` | Có tin báo mới cho chính người dùng này, không cần `watch` |

`AuctionState` có `auctionId` là mã phiên, các trường còn lại cùng tên và cùng nghĩa với `Auction` trong `openapi.yaml`:

```json
{
  "auctionId": 12,
  "version": 37,
  "status": "PUBLISHED",
  "currentPrice": 510000,
  "minimumNextBid": 520000,
  "highestBidderNo": 4,
  "bidCount": 18,
  "endsAt": "2027-01-15T13:02:00.000Z"
}
```

## Điều client phải làm

- Tin có thể mất hoặc tới sai thứ tự. Bỏ qua tin có `version` không lớn hơn `version` đang có.
- Gọi `GET /auctions/{id}` mỗi 30 giây khi đang theo dõi, để bù các tin bị mất.
- Đồng hồ đếm ngược chỉ để xem. Server quyết định phiên còn nhận trả giá hay không.
