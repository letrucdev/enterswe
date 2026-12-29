package com.example.cafe.examples.table;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.HandlerInterceptor;

/** Refuses an order that does not say which table it is for. */
class TableInterceptor implements HandlerInterceptor {

    private static final Logger log = LoggerFactory.getLogger(TableInterceptor.class);

    // #region interceptor
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (request.getHeader("Table") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Table number is required");
        }
        return true;
    }

    @Override
    public void afterCompletion(
            HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        log.info("Table {}: {}", request.getHeader("Table"), response.getStatus());
    }
    // #endregion interceptor
}
