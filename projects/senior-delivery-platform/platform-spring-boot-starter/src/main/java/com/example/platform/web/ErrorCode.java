package com.example.platform.web;

import org.springframework.http.HttpStatus;

/** Implemented by the enum of error codes in each service. */
public interface ErrorCode {

    String name();

    HttpStatus status();

    String detail();
}
