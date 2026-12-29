package com.example.delivery.monolith;

import org.springframework.http.HttpStatus;

enum ErrorCode {

    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "The request is not valid"),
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
