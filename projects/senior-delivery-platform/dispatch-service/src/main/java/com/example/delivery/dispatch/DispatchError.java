package com.example.delivery.dispatch;

import com.example.platform.web.ErrorCode;
import org.springframework.http.HttpStatus;

enum DispatchError implements ErrorCode {

    ZONE_NOT_SERVED(HttpStatus.CONFLICT, "Khu vực này chưa được phục vụ"),
    NO_SUCH_JOB(HttpStatus.CONFLICT, "Bạn không giữ đơn này hoặc chưa lấy hàng"),
    JOB_IN_PROGRESS(HttpStatus.CONFLICT, "Hãy giao xong đơn đang giữ trước");

    private final HttpStatus status;
    private final String detail;

    DispatchError(HttpStatus status, String detail) {
        this.status = status;
        this.detail = detail;
    }

    @Override
    public HttpStatus status() {
        return status;
    }

    @Override
    public String detail() {
        return detail;
    }
}
