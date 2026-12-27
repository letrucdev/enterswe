package com.example.tickets.shared;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Dữ liệu gửi lên không hợp lệ"),
    EVENT_TIME_INVALID(HttpStatus.BAD_REQUEST, "Giờ diễn phải ở tương lai và sau giờ mở bán"),
    EVENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy sự kiện"),
    TICKET_TYPE_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy loại vé"),
    ORDER_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng"),
    PAYMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy giao dịch"),
    EVENT_PUBLISHED(HttpStatus.CONFLICT, "Sự kiện đã được công bố"),
    SALES_CLOSED(HttpStatus.CONFLICT, "Sự kiện chưa mở bán hoặc đã diễn ra"),
    SOLD_OUT(HttpStatus.CONFLICT, "Không còn đủ vé"),
    TICKET_LIMIT_REACHED(HttpStatus.CONFLICT, "Đã đạt số vé tối đa cho mỗi người"),
    ORDER_CLOSED(HttpStatus.CONFLICT, "Đơn hàng không còn chờ trả tiền"),
    PAYMENT_MISMATCH(HttpStatus.CONFLICT, "Số tiền không khớp với đơn hàng"),
    DATA_CONFLICT(HttpStatus.CONFLICT, "Dữ liệu vừa bị thay đổi, hãy thử lại"),
    IDEMPOTENCY_KEY_REUSED(HttpStatus.UNPROCESSABLE_CONTENT, "Idempotency-Key đã dùng cho một yêu cầu khác"),
    PAYMENT_UNAVAILABLE(HttpStatus.SERVICE_UNAVAILABLE, "Cổng thanh toán đang gián đoạn, hãy thử lại sau");

    private final HttpStatus status;
    private final String detail;

    ErrorCode(HttpStatus status, String detail) {
        this.status = status;
        this.detail = detail;
    }

    public HttpStatus status() {
        return status;
    }

    public String detail() {
        return detail;
    }
}
