package com.example.platform.web;

/** A business rule said no. */
public class BusinessException extends RuntimeException {

    private final transient ErrorCode code;

    public BusinessException(ErrorCode code) {
        super(code.name());
        this.code = code;
    }

    public ErrorCode code() {
        return code;
    }
}
