package com.example.delivery.tracking;

import com.example.platform.web.ErrorCode;
import org.springframework.http.HttpStatus;

enum TrackingError implements ErrorCode {

    TRACKING_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy mã theo dõi");

    private final HttpStatus status;
    private final String detail;

    TrackingError(HttpStatus status, String detail) {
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
