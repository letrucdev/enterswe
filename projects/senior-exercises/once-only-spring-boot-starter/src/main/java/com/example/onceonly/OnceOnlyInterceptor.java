package com.example.onceonly;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.HandlerInterceptor;

class OnceOnlyInterceptor implements HandlerInterceptor {

    static final String HEADER = "Idempotency-Key";

    private static final String TAKEN = OnceOnlyInterceptor.class.getName() + ".key";
    private static final int MAX_LENGTH = 100;

    private final SeenKeys keys;

    OnceOnlyInterceptor(SeenKeys keys) {
        this.keys = keys;
    }

    // #region interceptor
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod method) || !method.hasMethodAnnotation(OnceOnly.class)) {
            return true;
        }
        if (request.getAttribute(TAKEN) != null) {
            // The same request again: Spring MVC comes back when an asynchronous method has its result.
            return true;
        }
        String sent = request.getHeader(HEADER);
        if (sent == null || sent.isBlank() || sent.length() > MAX_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Header " + HEADER + " is required");
        }
        // The same key for another address is another request.
        String key = request.getMethod() + " " + request.getRequestURI() + " " + sent;
        if (!keys.take(key)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This request has already been handled");
        }
        request.setAttribute(TAKEN, key);
        return true;
    }

    @Override
    public void afterCompletion(
            HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        Object key = request.getAttribute(TAKEN);
        if (key != null && (ex != null || response.getStatus() >= HttpStatus.BAD_REQUEST.value())) {
            keys.giveBack((String) key);
        }
    }
    // #endregion interceptor
}
