## Bối cảnh

Một nhóm sưu tầm đồ cũ đấu giá qua bình luận trên mạng xã hội. Người trả giá tải lại trang liên tục để biết giá mới. Hai người từng cùng được báo là thắng, nhiều người canh trả giá ở giây cuối, và cứ năm phiên lại có một phiên người thắng không trả tiền. Hệ thống mới là một REST API có kênh thời gian thực, cho web và ứng dụng di động.

## Mục tiêu

- Mỗi phiên có một kết quả duy nhất, kể cả khi nhiều người trả giá trong cùng một khoảnh khắc.
- Mọi người đang theo dõi thấy giá mới ngay, không phải tải lại trang.
- Trả giá ở giây cuối không giành được lợi thế.
- Người thắng có lý do để trả tiền, người thua luôn nhận lại đủ tiền cọc.
- Khi có sự cố, tìm được một lượt trả giá đã đi qua những đâu.

## Ngoài phạm vi

- Trả giá tự động tới một mức đặt trước, và rút lại lượt trả giá.
- Giá sàn bí mật. Giá khởi điểm là mức thấp nhất người bán chấp nhận.
- Giao hàng, khiếu nại, đánh giá người bán, phí dịch vụ.
- Chuyển tiền cho người bán. Hệ thống chỉ ghi lại số tiền người bán được nhận.
- Ảnh của món hàng, gửi email.
- Lưu số thẻ. Người mua nhập thẻ trên trang của cổng thanh toán.
- Giao diện người dùng. Source chỉ kèm một trang HTML tối giản để xem giá đổi.

## Thuật ngữ

| Thuật ngữ | Tên trong code | Nghĩa |
|---|---|---|
| Phiên đấu giá | `Auction` | Một món hàng được bán cho người trả giá cao nhất. |
| Người bán | `seller` | Người tạo phiên. |
| Người tham gia | `participant` | Người có tiền cọc đang được giữ ở một phiên. |
| Lượt trả giá | `Bid` | Một mức giá do một người tham gia đưa ra. |
| Giá hiện tại | `currentPrice` | Lượt trả giá cao nhất. Chưa ai trả giá thì chưa có. |
| Bước giá | `bidStep` | Số tiền tối thiểu phải trả thêm so với giá hiện tại. |
| Giờ kết thúc | `endsAt` | Giờ phiên ngừng nhận trả giá, có thể được dời khi gia hạn. |
| Tiền cọc | `Deposit` | Khoản tiền phải trả trước khi được trả giá. |
| Quyền mua | `Offer` | Quyền mua món hàng với một giá, trong một thời hạn. |
| Người kế tiếp | `runner-up` | Người có mức giá cao thứ hai, tính mỗi người một mức cao nhất. |
| Khoản hoàn | `Refund` | Một lần trả lại tiền qua cổng thanh toán. |
| Khoản được nhận | `SellerCredit` | Số tiền người bán được nhận từ một phiên. |
| Tin báo | `Notice` | Tin gửi riêng cho một người trong ứng dụng. |
| Cổng thanh toán | `PaymentGateway` | Dịch vụ ngoài thu tiền và hoàn tiền. |

### Trạng thái của phiên

| Trạng thái | Nghĩa | Chuyển sang |
|---|---|---|
| `DRAFT` | Bản nháp, chỉ người bán thấy | `PUBLISHED`, `CANCELLED` |
| `PUBLISHED` | Đã công bố: sắp mở hoặc đang nhận trả giá, tùy giờ | `AWAITING_PAYMENT`, `UNSOLD`, `CANCELLED` |
| `AWAITING_PAYMENT` | Đã đóng, đợi người có quyền mua trả tiền | `SOLD`, `UNSOLD`, `CANCELLED` |
| `SOLD` | Đã trả đủ tiền | |
| `UNSOLD` | Không có ai trả giá, hoặc không ai trả tiền | |
| `CANCELLED` | Bị người bán hoặc quản trị viên hủy | |

### Trạng thái của tiền cọc

| Trạng thái | Nghĩa |
|---|---|
| `PENDING` | Đợi trả tiền |
| `EXPIRED` | Phiên đã kết thúc hoặc bị hủy mà cọc chưa được trả |
| `HELD` | Đã trả, đang được giữ |
| `APPLIED` | Đã trừ vào tiền mua |
| `FORFEITED` | Đã mất cho người bán |
| `REFUND_DUE` | Đang được hoàn |
| `REFUNDED` | Đã hoàn xong |

## Quy tắc nghiệp vụ

Mọi số tiền là số nguyên, đơn vị đồng. Mọi mốc giờ lấy theo đồng hồ của hệ thống, tại lúc lượt đó tới lượt xử lý, không theo lúc người dùng bấm nút.

### Phiên đấu giá

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-01 | Giá khởi điểm là bội số của 10.000 đồng, từ 10.000 đồng đến 10 tỷ đồng. Bước giá là bội số của 1.000 đồng, từ 1.000 đồng đến bằng giá khởi điểm. | `VALIDATION_FAILED` |
| BR-02 | Phiên kéo dài từ 5 phút đến 7 ngày. Khi công bố, giờ mở phải ở tương lai. | `AUCTION_TIME_INVALID` |
| BR-03 | Bản nháp chỉ người bán thấy. Với người khác, kể cả quản trị viên, nó như không tồn tại. | `AUCTION_NOT_FOUND` |
| BR-04 | Chỉ người bán sửa, công bố được phiên của mình, và chỉ khi còn là bản nháp. | `AUCTION_NOT_FOUND`, `AUCTION_NOT_DRAFT` |
| BR-05 | Người bán hủy được phiên của mình khi chưa tới giờ mở. Quản trị viên hủy được mọi phiên `PUBLISHED` hoặc `AWAITING_PAYMENT` và phải ghi lý do. | `CANCEL_NOT_ALLOWED` |

### Tiền cọc

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-06 | Tiền cọc bằng 10% giá khởi điểm. Mỗi người có tối đa một khoản cọc cho một phiên. | `DEPOSIT_ALREADY_PAID` |
| BR-07 | Đặt cọc được từ lúc phiên được công bố tới giờ kết thúc. Người bán không đặt cọc cho phiên của mình. | `AUCTION_NOT_OPEN`, `OWN_AUCTION` |
| BR-08 | Tiền cọc được giữ tới khi phiên có kết quả, không rút sớm được. | |

### Trả giá

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-09 | Chỉ trả giá được từ giờ mở tới trước giờ kết thúc. Lượt được xử lý đúng giờ kết thúc hoặc sau đó bị từ chối. | `AUCTION_NOT_OPEN` |
| BR-10 | Người bán không trả giá cho phiên của mình. | `OWN_AUCTION` |
| BR-11 | Phải có tiền cọc `HELD` mới trả giá được. | `DEPOSIT_REQUIRED` |
| BR-12 | Lượt đầu tiên ít nhất bằng giá khởi điểm. Các lượt sau ít nhất bằng giá hiện tại cộng một bước giá. Mức giá là bội số của 1.000 đồng, tối đa 100 tỷ đồng. | `BID_TOO_LOW`, `VALIDATION_FAILED` |
| BR-13 | Người đang giữ giá cao nhất không tự trả giá thêm. | `ALREADY_HIGHEST` |
| BR-14 | Gửi lại cùng một `Idempotency-Key` thì nhận lại lượt trả giá cũ. Cùng khóa mà khác phiên hoặc khác mức giá thì bị từ chối. | `IDEMPOTENCY_KEY_REUSED` |
| BR-15 | Lượt trả giá hợp lệ trong 2 phút cuối dời giờ kết thúc thành đúng 2 phút sau lượt đó. Giờ kết thúc không bao giờ muộn quá 30 phút so với giờ ban đầu. | |
| BR-16 | Mỗi người gửi tối đa 10 lượt trả giá trong 10 giây, tính cả lượt bị từ chối. | HTTP 429, `TOO_MANY_REQUESTS` |
| BR-17 | Người khác chỉ thấy số thứ tự của người trả giá trong phiên, không thấy tên, email hay mã tài khoản. | |

### Kết thúc và trả tiền

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-18 | Mỗi phiên đóng đúng một lần, không sớm hơn giờ kết thúc. Có lượt trả giá thì người trả cao nhất nhận quyền mua với giá của họ. Không có thì phiên thành `UNSOLD`. | |
| BR-19 | Khi phiên đóng, mọi khoản cọc `HELD` được hoàn đủ, trừ cọc của người thắng và người kế tiếp. Cọc của người kế tiếp được hoàn ngay khi người thắng trả tiền. | |
| BR-20 | Quyền mua có hạn 24 giờ. Số tiền phải trả bằng giá mua trừ tiền cọc. | `OFFER_CLOSED` |
| BR-21 | Người thắng quá hạn mà chưa trả thì mất cọc cho người bán, và người kế tiếp được mời một lần, với mức giá cao nhất của chính họ. | |
| BR-22 | Người kế tiếp từ chối hoặc để quá hạn thì được hoàn đủ cọc, và phiên thành `UNSOLD`. Chỉ người kế tiếp từ chối được quyền mua. | `OFFER_NOT_DECLINABLE` |
| BR-23 | Trả đủ tiền thì quyền mua thành `PAID`, cọc thành `APPLIED`, phiên thành `SOLD`. Người bán được ghi nhận một khoản bằng giá mua. Cọc bị mất cũng được ghi nhận cho người bán. | |
| BR-24 | Khi phiên bị hủy, quyền mua đang mở bị đóng và mọi khoản cọc `HELD` được hoàn đủ. Cọc đã mất trước đó thì không. | |

### Cổng thanh toán

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-25 | Thông báo từ cổng thanh toán phải có chữ ký đúng. Một thông báo gửi nhiều lần chỉ có tác dụng một lần. | HTTP 401 |
| BR-26 | Số tiền trong thông báo phải khớp với khoản phải trả. | `PAYMENT_MISMATCH` |
| BR-27 | Đường dẫn trả tiền hết hiệu lực đúng hạn của khoản đó. Hệ thống đợi thêm 5 phút cho thông báo tới trễ rồi mới coi quyền mua là quá hạn. | |
| BR-28 | Tiền về khi khoản cọc hoặc quyền mua đã đóng thì được hoàn lại, đúng một lần. | |
| BR-29 | Hoàn tiền lỗi thì hệ thống thử lại tối đa 5 lần, mỗi lần đợi lâu hơn lần trước. Vẫn lỗi thì khoản hoàn thành `FAILED` và quản trị viên cho chạy lại được. Chạy lại không bao giờ hoàn hai lần. | `REFUND_NOT_FAILED` |

### Quyền xem

| Mã | Quy tắc | Mã lỗi khi vi phạm |
|---|---|---|
| BR-30 | Mỗi người chỉ thấy tiền cọc, quyền mua, khoản hoàn, khoản được nhận và tin báo của mình. Thứ của người khác được trả lời như không tồn tại. | `OFFER_NOT_FOUND`, `DEPOSIT_NOT_FOUND` |
| BR-31 | Chỉ quản trị viên xem được các khoản hoàn bị lỗi và cho chạy lại. | HTTP 403 |
| BR-32 | Mỗi sự việc tạo đúng một tin báo cho mỗi người liên quan. | |

### Tin báo

| Loại | Ai nhận | Khi nào |
|---|---|---|
| `OUTBID` | Người vừa mất giá cao nhất | Có người trả giá cao hơn |
| `AUCTION_WON` | Người thắng | Phiên đóng |
| `PURCHASE_INVITED` | Người kế tiếp | Được mời mua |
| `PURCHASE_EXPIRED` | Người có quyền mua | Để quá hạn trả tiền |
| `AUCTION_SOLD` | Người bán, người mua | Tiền mua đã được trả |
| `AUCTION_UNSOLD` | Người bán | Phiên kết thúc mà không bán được |
| `AUCTION_CANCELLED` | Người bán và mọi người có cọc `HELD` | Quản trị viên hủy phiên. Người bán tự hủy thì chỉ người đặt cọc nhận. |
| `DEPOSIT_REFUNDED` | Người đặt cọc | Tiền cọc đã được hoàn xong |

### Thứ tự kiểm tra

- **Trả giá:** BR-16, dữ liệu hợp lệ, BR-14, phiên tồn tại (BR-03), BR-10, BR-09, BR-11, BR-13, BR-12.
- **Đặt cọc:** phiên tồn tại (BR-03), người bán (BR-07), giờ (BR-07), BR-06.
- **Trả tiền mua:** quyền mua nhìn thấy được (BR-30), BR-20.
- **Từ chối quyền mua:** quyền mua nhìn thấy được (BR-30), BR-20, BR-22.

## Đặc tả use case

### UC-01 Tạo và công bố phiên

- **Tác nhân:** Người bán, là bất kỳ ai đã đăng nhập
- **Luồng chính:** Nhập tên, mô tả, giá khởi điểm, bước giá, giờ mở, giờ kết thúc. Xem lại, sửa nếu cần, rồi công bố.
- **Luồng lỗi:** Giờ mở đã qua lúc công bố thì báo `AUCTION_TIME_INVALID`. Người bán sửa giờ rồi công bố lại.

### UC-02 Tìm và xem phiên

- **Tác nhân:** Mọi người, không cần đăng nhập
- **Luồng chính:** Tìm theo tên, có dấu hay không dấu đều được, lọc theo sắp mở, đang nhận trả giá hoặc đã kết thúc. Mở một phiên để xem giá hiện tại, giờ kết thúc và lịch sử trả giá.

### UC-03 Đặt cọc

- **Tác nhân:** Người đã đăng nhập, cổng thanh toán
- **Luồng chính:** Người dùng nhận đường dẫn trả tiền cọc. Cổng thanh toán báo kết quả. Tiền cọc chuyển sang `HELD` và người đó có một số thứ tự trong phiên.
- **Luồng phụ:** Xin đường dẫn lần nữa khi chưa trả thì vẫn là khoản cọc cũ.
- **Luồng lỗi:** Cổng thanh toán không trả lời thì báo `PAYMENT_UNAVAILABLE`. Tiền về sau khi phiên kết thúc thì được hoàn theo BR-28.

### UC-04 Theo dõi trực tiếp

- **Tác nhân:** Người đã đăng nhập
- **Luồng chính:** Mở kết nối và chọn phiên muốn theo dõi. Hệ thống gửi tình trạng hiện tại, sau đó gửi mỗi lần giá, giờ kết thúc hoặc trạng thái thay đổi.
- **Luồng phụ:** Mất kết nối thì kết nối lại và nhận tình trạng mới nhất. Tin tới muộn không làm giá trên màn hình lùi lại.
- **Luồng lỗi:** Đăng nhập hết hạn thì kết nối bị ngắt. Người dùng lấy token mới rồi kết nối lại.

### UC-05 Trả giá

- **Tác nhân:** Người tham gia
- **Luồng chính:** Nhập mức giá. Hệ thống nhận lượt trả giá, báo giá mới cho mọi người đang theo dõi và gửi tin báo cho người vừa bị vượt giá.
- **Luồng phụ:** Trả giá trong 2 phút cuối thì phiên được gia hạn theo BR-15.
- **Luồng lỗi:** Có người vừa trả cao hơn thì báo `BID_TOO_LOW`, kèm mức thấp nhất đang được nhận.

### UC-06 Đóng phiên

- **Tác nhân:** Hệ thống
- **Luồng chính:** Tới giờ kết thúc, phiên đóng. Người thắng nhận quyền mua và tin báo. Tiền cọc của những người còn lại được xử lý theo BR-19.

### UC-07 Trả tiền mua

- **Tác nhân:** Người có quyền mua, cổng thanh toán
- **Luồng chính:** Nhận đường dẫn, trả số tiền còn lại trong 24 giờ. Phiên thành `SOLD`.
- **Luồng lỗi:** Quá hạn thì áp dụng BR-21 với người thắng, BR-22 với người kế tiếp.

### UC-08 Trả lời lời mời mua

- **Tác nhân:** Người kế tiếp
- **Luồng chính:** Nhận tin báo có quyền mua với giá của mình. Trả tiền như UC-07, hoặc từ chối và nhận lại cọc.

### UC-09 Hủy phiên

- **Tác nhân:** Người bán, quản trị viên
- **Luồng chính:** Phiên thành `CANCELLED`. Mọi người có tiền cọc nhận tin báo và được hoàn theo BR-24.

### UC-10 Hoàn tiền

- **Tác nhân:** Hệ thống, quản trị viên
- **Luồng chính:** Hệ thống gửi lệnh hoàn tới cổng thanh toán và ghi lại kết quả.
- **Luồng lỗi:** Lỗi thì thử lại theo BR-29. Quản trị viên xem các khoản `FAILED` và cho chạy lại từng khoản.

### UC-11 Xem những gì liên quan tới mình

- **Tác nhân:** Người đã đăng nhập
- **Luồng chính:** Xem phiên đang bán, tiền cọc, quyền mua, khoản hoàn, khoản được nhận và tin báo, mới nhất trước.

## Tiêu chí nghiệm thu

**Trả giá**

- **AC-01:** Cho phiên có giá hiện tại 500.000 đồng, bước giá 10.000 đồng, khi 50 người tham gia, không ai đang giữ giá cao nhất, cùng trả 510.000 đồng, thì đúng một người nhận 201, những người khác nhận 409 `BID_TOO_LOW`.
- **AC-02:** Cho phiên có hai server cùng nhận 200 lượt trả giá với các mức khác nhau, thì mỗi lượt được nhận cao hơn lượt được nhận ngay trước nó ít nhất một bước giá.
- **AC-03:** Cho người chưa đặt cọc, khi trả giá, thì nhận 409 `DEPOSIT_REQUIRED` và giá không đổi.
- **AC-04:** Khi gửi hai lần cùng `Idempotency-Key` và cùng mức giá, thì nhận cùng một lượt trả giá và lịch sử chỉ có một dòng.
- **AC-05:** Cho người bán, khi trả giá phiên của mình, thì nhận 409 `OWN_AUCTION`.
- **AC-06:** Khi một người gửi 11 lượt trả giá trong 10 giây, thì lượt thứ 11 nhận 429.
- **AC-07:** Khi xem lịch sử trả giá, thì không có tên, email hay mã tài khoản của ai.

**Gia hạn và đóng phiên**

- **AC-08:** Cho phiên còn 30 giây, khi có lượt trả giá hợp lệ, thì giờ kết thúc là đúng 2 phút sau lượt đó. Lượt bị từ chối không dời giờ.
- **AC-09:** Cho phiên đã dời giờ kết thúc 29 phút, khi có lượt trả giá lúc còn 30 giây, thì giờ kết thúc là đúng 30 phút sau giờ ban đầu.
- **AC-10:** Cho phiên còn chưa tới 10 mili giây, khi lượt trả giá và việc đóng phiên chạy cùng lúc, thì hoặc lượt đó được nhận và phiên gia hạn, hoặc lượt đó bị từ chối và phiên đóng. Không bao giờ có lượt được nhận mà không được tính.
- **AC-11:** Khi hai server cùng đóng một phiên, thì chỉ có một quyền mua và mỗi khoản cọc được hoàn đúng một lần.
- **AC-12:** Cho Redis mất toàn bộ dữ liệu trước giờ kết thúc, khi Redis chạy lại, thì phiên vẫn đóng, trễ nhất 1 phút sau giờ kết thúc hoặc sau khi Redis chạy lại.

**Tiền**

- **AC-13:** Cho phiên có giá khởi điểm 1.000.000 đồng và 4 người tham gia đều đã trả giá, khi đóng với giá 3.000.000 đồng, thì người thắng phải trả 2.900.000 đồng, hai người có giá thấp nhất được hoàn mỗi người 100.000 đồng, cọc của người kế tiếp vẫn được giữ.
- **AC-14:** Khi người thắng ở AC-13 trả tiền, thì phiên thành `SOLD`, người kế tiếp được hoàn 100.000 đồng và người bán được ghi nhận 3.000.000 đồng.
- **AC-15:** Khi người thắng ở AC-13 để quá hạn, thì cọc của họ thành `FORFEITED`, người bán được ghi nhận 100.000 đồng, và người kế tiếp có quyền mua 24 giờ với giá cao nhất của chính họ.
- **AC-16:** Cho người kế tiếp từ chối, thì cọc được hoàn đủ, phiên thành `UNSOLD` và không ai khác được mời.
- **AC-17:** Khi cổng thanh toán gửi một thông báo thành công hai lần, thì chỉ có một khoản được ghi nhận cho người bán.
- **AC-18:** Cho quyền mua đã quá hạn, khi tiền về, thì cổng thanh toán nhận đúng một lệnh hoàn cho số tiền đó và cọc vẫn là `FORFEITED`.
- **AC-19:** Cho phiên có 20 khoản cọc, khi quản trị viên hủy, thì cả 20 khoản được hoàn và mỗi người nhận đúng một tin `AUCTION_CANCELLED`.
- **AC-20:** Khi cổng thanh toán từ chối hoàn 5 lần, thì khoản hoàn thành `FAILED`. Khi quản trị viên cho chạy lại và cổng thanh toán đã hoạt động, thì thành `SUCCEEDED` và tiền chỉ được hoàn một lần.
- **AC-21:** Khi chữ ký của thông báo sai, thì nhận 401 và không có gì thay đổi.

**Thời gian thực và sự cố**

- **AC-22:** Cho A theo dõi ở server 1 và B theo dõi ở server 2, khi C trả giá ở server 2, thì cả A và B nhận giá mới.
- **AC-23:** Khi kết nối bằng token thiếu, sai hoặc của ứng dụng khác, thì kết nối bị ngắt và không nhận được giá nào.
- **AC-24:** Cho kết nối đang mở, khi token hết hạn, thì kết nối bị ngắt.
- **AC-25:** Cho người dùng mất kết nối trong lúc có 3 lượt trả giá, khi kết nối lại và theo dõi, thì nhận ngay giá hiện tại đúng.
- **AC-26:** Khi Redis ngừng chạy, thì vẫn xem phiên và trả giá được, và tiến trình của server không dừng.
- **AC-27:** Khi Kafka ngừng chạy, thì vẫn trả giá được. Khi Kafka chạy lại, thì các tin báo còn thiếu được tạo đủ, không trùng.
- **AC-28:** Khi cổng thanh toán lỗi liên tục, thì hệ thống ngừng gọi nó một lúc và trả 503 `PAYMENT_UNAVAILABLE` ngay.

**Quyền xem và tìm kiếm**

- **AC-29:** Cho người mua B, khi mở quyền mua của người mua A, thì nhận 404.
- **AC-30:** Cho người không có vai trò `ADMIN`, khi hủy phiên bằng API quản trị, thì nhận 403.
- **AC-31:** Khi tìm `dong ho`, thì thấy phiên `Đồng hồ quả quýt`.

## Yêu cầu phi chức năng

- Với 200 request đọc và 50 lượt trả giá mỗi giây trên một máy: 95% request đọc dưới 100 ms, 95% lượt trả giá dưới 300 ms, không có lỗi 5xx.
- Với 1.000 người cùng theo dõi một phiên: 95% nhận giá mới trong 500 ms sau khi lượt trả giá được nhận.
- Bình thường, phiên đóng trong 1 giây sau giờ kết thúc.
- Một request, các việc nền và mọi message do nó sinh ra có chung một trace id trong log.
- Log không chứa token, chữ ký, email hay đường dẫn trả tiền.
- Chạy được nhiều bản cùng lúc, không cần giữ người dùng ở một server.
- Mọi thời điểm trả về theo UTC, định dạng ISO 8601.
- Lỗi nghiệp vụ trả về theo Problem Details (RFC 9457).
