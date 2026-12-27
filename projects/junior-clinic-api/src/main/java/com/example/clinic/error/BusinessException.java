package com.example.clinic.error;

public class BusinessException extends RuntimeException {

    private final ErrorCode code;

    public BusinessException(ErrorCode code) {
        super(code.detail());
        this.code = code;
    }

    public ErrorCode code() {
        return code;
    }
}
