package com.example.delivery.monolith;

import org.springframework.http.HttpStatus;

enum ErrorCode {

    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Dữ liệu gửi lên không hợp lệ"),
    ZONE_NOT_SERVED(HttpStatus.CONFLICT, "Khu vực này chưa được phục vụ"),
    INSUFFICIENT_BALANCE(HttpStatus.CONFLICT, "Ví không đủ tiền"),
    KEY_REUSED(HttpStatus.CONFLICT, "Idempotency-Key này đã dùng cho một số tiền khác"),
    DELIVERY_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy đơn giao"),
    DELIVERY_CLOSED(HttpStatus.CONFLICT, "Đơn không còn hủy được"),
    TRACKING_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy mã theo dõi"),
    NO_SUCH_JOB(HttpStatus.CONFLICT, "Bạn không giữ đơn này hoặc chưa lấy hàng"),
    JOB_IN_PROGRESS(HttpStatus.CONFLICT, "Hãy giao xong đơn đang giữ trước");

    private final HttpStatus status;
    private final String detail;

    ErrorCode(HttpStatus status, String detail) {
        this.status = status;
        this.detail = detail;
    }

    HttpStatus status() {
        return status;
    }

    String detail() {
        return detail;
    }
}
