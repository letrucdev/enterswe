package com.example.delivery.monolith;

class BusinessException extends RuntimeException {

    private final ErrorCode code;

    BusinessException(ErrorCode code) {
        super(code.name());
        this.code = code;
    }

    ErrorCode code() {
        return code;
    }
}
