package com.example.library.error;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    BOOK_NOT_FOUND(HttpStatus.NOT_FOUND, "Book not found"),
    MEMBER_NOT_FOUND(HttpStatus.NOT_FOUND, "Member not found"),
    LOAN_NOT_FOUND(HttpStatus.NOT_FOUND, "Loan not found"),

    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "The request is not valid"),

    ISBN_EXISTS(HttpStatus.CONFLICT, "ISBN already exists"),
    EMAIL_EXISTS(HttpStatus.CONFLICT, "Email is already registered"),
    COPIES_BELOW_BORROWED(HttpStatus.CONFLICT, "Total copies cannot be fewer than the copies on loan"),
    MEMBER_LOCKED(HttpStatus.CONFLICT, "The member is locked"),
    MEMBER_HAS_OVERDUE(HttpStatus.CONFLICT, "The member has overdue books"),
    LOAN_LIMIT_REACHED(HttpStatus.CONFLICT, "The member has reached the loan limit"),
    BOOK_ALREADY_BORROWED(HttpStatus.CONFLICT, "The member is already borrowing this book"),
    BOOK_UNAVAILABLE(HttpStatus.CONFLICT, "All copies of this book are on loan"),
    LOAN_ALREADY_RETURNED(HttpStatus.CONFLICT, "The loan has already been returned"),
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
