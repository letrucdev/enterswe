package com.example.library.error;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    BOOK_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy sách"),
    MEMBER_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy bạn đọc"),
    LOAN_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy phiếu mượn"),

    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Dữ liệu gửi lên không hợp lệ"),

    ISBN_EXISTS(HttpStatus.CONFLICT, "ISBN đã tồn tại"),
    EMAIL_EXISTS(HttpStatus.CONFLICT, "Email đã được đăng ký"),
    COPIES_BELOW_BORROWED(HttpStatus.CONFLICT, "Tổng số bản không được nhỏ hơn số bản đang cho mượn"),
    MEMBER_LOCKED(HttpStatus.CONFLICT, "Bạn đọc đang bị khóa"),
    MEMBER_HAS_OVERDUE(HttpStatus.CONFLICT, "Bạn đọc còn sách quá hạn chưa trả"),
    LOAN_LIMIT_REACHED(HttpStatus.CONFLICT, "Bạn đọc đã mượn đủ số sách cho phép"),
    BOOK_ALREADY_BORROWED(HttpStatus.CONFLICT, "Bạn đọc đang mượn cuốn sách này"),
    BOOK_UNAVAILABLE(HttpStatus.CONFLICT, "Sách đã được mượn hết"),
    LOAN_ALREADY_RETURNED(HttpStatus.CONFLICT, "Phiếu mượn đã được trả"),
    DATA_CONFLICT(HttpStatus.CONFLICT, "Dữ liệu vừa bị thay đổi, hãy thử lại");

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
