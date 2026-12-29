# Review: PointsService

Cảm ơn bạn, tên và luồng đọc rất dễ theo. Có bốn chỗ cần sửa trước khi merge.

**Phải sửa**

1. `add`: hai hóa đơn của cùng một khách đến cùng lúc thì mất điểm của một hóa đơn. Cả hai đọc 100, rồi cả hai ghi 110. Hãy để database cộng: `SET points = points + ?`. Nhờ bạn thêm một test gọi song song, test đó phải hỏng với code hiện tại.
2. `add`: quầy gửi lại hóa đơn thì khách được cộng hai lần. Bảng `points_entry` đã có primary key là mã hóa đơn. Thêm dòng vào đó trước, trùng thì thôi.
3. `search`: ghép chuỗi vào SQL. Gõ `' OR '1%'='1` là xem được khách của mọi chi nhánh.
4. `add`: `catch (Exception)` nuốt lỗi. Quầy nhận được 200 dù điểm chưa cộng, và không ai biết.

**Nên sửa**

5. Log đang ghi số điện thoại khách. Đó là dữ liệu cá nhân, và nhiều người đọc được log. Ghi mã hóa đơn là đủ để tìm.

**Nit:** `p` có thể tên là `points`.

**Hỏi:** điểm có hết hạn không? Đặc tả không nói. Nếu có thì nên trả lời trước khi chốt bảng.
