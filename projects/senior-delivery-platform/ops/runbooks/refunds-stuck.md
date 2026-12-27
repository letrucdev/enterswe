# Đơn kẹt ở trạng thái đang hủy

**Ảnh hưởng:** khách đã hủy nhưng chưa nhận lại tiền.

1. `dispatch-service` có đang chạy không? Nó chạy lại thì các đơn tự xong, không cần làm gì thêm.
2. Có message trong `dispatch-commands-dlt` không? Có thì làm theo `dead-letters.md`.
3. Không tự hoàn tiền bằng tay khi `dispatch-service` chưa trả lời. Tài xế có thể đang cầm hàng.
