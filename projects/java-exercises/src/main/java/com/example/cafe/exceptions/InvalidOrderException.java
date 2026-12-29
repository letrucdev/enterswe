package com.example.cafe.exceptions;

public class InvalidOrderException extends RuntimeException {
    public InvalidOrderException(String message, Throwable cause) {
        super(message, cause);
    }
}
