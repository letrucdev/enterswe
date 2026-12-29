# Hủy món

Khách được hủy món khi quán chưa bắt đầu pha.

- BR-01: Chỉ hủy được món đang ở trạng thái `WAITING`.
- BR-02: Món đã trả tiền thì được hoàn đúng số tiền đã trả.
- BR-03: Gửi lệnh hủy hai lần thì chỉ hoàn tiền một lần.

Nghiệm thu:

- Món đang `MAKING`, khách hủy: trả lời 409, món vẫn `MAKING`. (BR-01)
- Hủy món 45.000 đồng đã trả tiền, gửi lệnh hai lần: hoàn 45.000 đồng một lần. (BR-02, BR-03)
