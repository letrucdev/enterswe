package com.example.delivery.gateway;

import java.net.http.HttpTimeoutException;
import org.springframework.core.NestedExceptionUtils;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.ResourceAccessException;

/** Tells the client that a service behind the gateway did not answer, which is not a fault of the gateway. */
@RestControllerAdvice
class UpstreamErrors {

    @ExceptionHandler
    ResponseEntity<ProblemDetail> handle(ResourceAccessException ex) {
        return NestedExceptionUtils.getMostSpecificCause(ex) instanceof HttpTimeoutException
                ? answer(HttpStatus.GATEWAY_TIMEOUT, "UPSTREAM_TIMEOUT")
                : answer(HttpStatus.BAD_GATEWAY, "UPSTREAM_UNAVAILABLE");
    }

    private static ResponseEntity<ProblemDetail> answer(HttpStatus status, String code) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, "The system is busy, try again later");
        problem.setProperty("code", code);
        return ResponseEntity.status(status).header(HttpHeaders.RETRY_AFTER, "2").body(problem);
    }
}
