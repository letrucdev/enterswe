package com.example.platform.web;

import java.util.Map;
import java.util.TreeMap;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@AutoConfiguration
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@ConditionalOnClass(ResponseEntityExceptionHandler.class)
public class WebErrorAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean(ResponseEntityExceptionHandler.class)
    ApiExceptionHandler apiExceptionHandler() {
        return new ApiExceptionHandler();
    }

    @RestControllerAdvice
    static class ApiExceptionHandler extends ResponseEntityExceptionHandler {

        @ExceptionHandler(BusinessException.class)
        ResponseEntity<ProblemDetail> handleBusiness(BusinessException ex) {
            ProblemDetail problem = problem(ex.code().status(), ex.code().detail(), ex.code().name());
            return ResponseEntity.of(problem).build();
        }

        @Override
        protected ResponseEntity<Object> handleMethodArgumentNotValid(
                MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
            Map<String, String> errors = new TreeMap<>();
            ex.getBindingResult()
                    .getFieldErrors()
                    .forEach(error -> errors.putIfAbsent(error.getField(), error.getDefaultMessage()));
            ProblemDetail problem =
                    problem(HttpStatus.BAD_REQUEST, "Dữ liệu gửi lên không hợp lệ", "VALIDATION_FAILED");
            problem.setProperty("errors", errors);
            return handleExceptionInternal(ex, problem, headers, status, request);
        }

        private static ProblemDetail problem(HttpStatus status, String detail, String code) {
            ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
            problem.setProperty("code", code);
            return problem;
        }
    }
}
