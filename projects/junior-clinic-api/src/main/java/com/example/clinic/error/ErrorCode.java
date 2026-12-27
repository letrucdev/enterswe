package com.example.clinic.error;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Dữ liệu gửi lên không hợp lệ"),
    SLOT_TIME_INVALID(HttpStatus.BAD_REQUEST, "Khung giờ không nằm trong giờ làm việc hoặc sai độ dài"),
    BAD_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không đúng"),
    REFRESH_TOKEN_INVALID(HttpStatus.UNAUTHORIZED, "Phiên đăng nhập không còn hiệu lực"),
    SLOT_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy khung giờ"),
    APPOINTMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy lịch khám"),
    EMAIL_EXISTS(HttpStatus.CONFLICT, "Email đã được đăng ký"),
    SLOT_OVERLAP(HttpStatus.CONFLICT, "Khung giờ chồng lên một khung giờ đã có"),
    SLOT_IN_USE(HttpStatus.CONFLICT, "Khung giờ đã có người đặt nên không xóa được"),
    SLOT_STARTED(HttpStatus.CONFLICT, "Khung giờ đã bắt đầu"),
    SLOT_TAKEN(HttpStatus.CONFLICT, "Khung giờ đã có người đặt"),
    APPOINTMENT_CLOSED(HttpStatus.CONFLICT, "Lịch khám đã hủy hoặc đã khám xong"),
    APPOINTMENT_NOT_STARTED(HttpStatus.CONFLICT, "Chưa tới giờ khám"),
    CANCEL_TOO_LATE(HttpStatus.CONFLICT, "Đã quá hạn tự hủy lịch, hãy liên hệ lễ tân"),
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
