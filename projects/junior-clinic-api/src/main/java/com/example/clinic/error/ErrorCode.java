package com.example.clinic.error;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "The request is not valid"),
    SLOT_TIME_INVALID(HttpStatus.BAD_REQUEST, "The time slot is outside working hours or has the wrong length"),
    BAD_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Email or password is wrong"),
    REFRESH_TOKEN_INVALID(HttpStatus.UNAUTHORIZED, "The login session is no longer valid"),
    SLOT_NOT_FOUND(HttpStatus.NOT_FOUND, "Time slot not found"),
    APPOINTMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Appointment not found"),
    EMAIL_EXISTS(HttpStatus.CONFLICT, "Email is already registered"),
    SLOT_OVERLAP(HttpStatus.CONFLICT, "The time slot overlaps an existing one"),
    SLOT_IN_USE(HttpStatus.CONFLICT, "The time slot has been booked, so it cannot be deleted"),
    SLOT_STARTED(HttpStatus.CONFLICT, "The time slot has already started"),
    SLOT_TAKEN(HttpStatus.CONFLICT, "The time slot is already booked"),
    APPOINTMENT_CLOSED(HttpStatus.CONFLICT, "The appointment is already cancelled or completed"),
    APPOINTMENT_NOT_STARTED(HttpStatus.CONFLICT, "It is not yet time for the appointment"),
    CANCEL_TOO_LATE(HttpStatus.CONFLICT, "It is too late to cancel online, contact the receptionist"),
    DATA_CONFLICT(HttpStatus.CONFLICT, "The data has just changed, try again");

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
