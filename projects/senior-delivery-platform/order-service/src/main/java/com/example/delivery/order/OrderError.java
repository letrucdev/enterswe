package com.example.delivery.order;

import com.example.platform.web.ErrorCode;
import org.springframework.http.HttpStatus;

public enum OrderError implements ErrorCode {

    ZONE_NOT_SERVED(HttpStatus.CONFLICT, "This zone is not served yet"),
    INSUFFICIENT_BALANCE(HttpStatus.CONFLICT, "Not enough money in the wallet"),
    KEY_REUSED(HttpStatus.CONFLICT, "This Idempotency-Key was already used for another amount"),
    DELIVERY_NOT_FOUND(HttpStatus.NOT_FOUND, "Delivery not found"),
    DELIVERY_CLOSED(HttpStatus.CONFLICT, "This delivery can no longer be cancelled"),
    TRACKING_NOT_FOUND(HttpStatus.NOT_FOUND, "Tracking code not found"),
    NO_SUCH_JOB(HttpStatus.CONFLICT, "You do not hold this delivery or have not picked it up"),
    JOB_IN_PROGRESS(HttpStatus.CONFLICT, "Finish the delivery you hold first");

    private final HttpStatus status;
    private final String detail;

    OrderError(HttpStatus status, String detail) {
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
