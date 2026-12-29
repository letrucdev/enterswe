package com.example.delivery.dispatch;

import com.example.platform.web.ErrorCode;
import org.springframework.http.HttpStatus;

enum DispatchError implements ErrorCode {

    ZONE_NOT_SERVED(HttpStatus.CONFLICT, "This zone is not served yet"),
    NO_SUCH_JOB(HttpStatus.CONFLICT, "You do not hold this delivery or have not picked it up"),
    JOB_IN_PROGRESS(HttpStatus.CONFLICT, "Finish the delivery you hold first");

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
