package com.example.tickets.shared;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "The request is not valid"),
    EVENT_TIME_INVALID(HttpStatus.BAD_REQUEST, "The start time must be in the future and after sales open"),
    EVENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Event not found"),
    TICKET_TYPE_NOT_FOUND(HttpStatus.NOT_FOUND, "Ticket type not found"),
    ORDER_NOT_FOUND(HttpStatus.NOT_FOUND, "Order not found"),
    PAYMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Payment not found"),
    EVENT_PUBLISHED(HttpStatus.CONFLICT, "The event is already published"),
    SALES_CLOSED(HttpStatus.CONFLICT, "Sales are not open yet, or the event has already started"),
    SOLD_OUT(HttpStatus.CONFLICT, "Not enough tickets left"),
    TICKET_LIMIT_REACHED(HttpStatus.CONFLICT, "You have reached the ticket limit per person"),
    ORDER_CLOSED(HttpStatus.CONFLICT, "The order is no longer waiting for payment"),
    PAYMENT_MISMATCH(HttpStatus.CONFLICT, "The amount does not match the order"),
    DATA_CONFLICT(HttpStatus.CONFLICT, "The data has just changed, try again"),
    IDEMPOTENCY_KEY_REUSED(
            HttpStatus.UNPROCESSABLE_CONTENT, "The Idempotency-Key was already used for another request"),
    PAYMENT_UNAVAILABLE(HttpStatus.SERVICE_UNAVAILABLE, "The payment gateway is down, try again later");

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
