package com.example.requestlog;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.filter.OncePerRequestFilter;

class RequestLogFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(RequestLogFilter.class);

    private final RequestLogFormat format;
    private final Duration slow;

    RequestLogFilter(RequestLogFormat format, Duration slow) {
        this.format = format;
        this.slow = slow;
    }

    // #region filter
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        long start = System.nanoTime();
        try {
            chain.doFilter(request, response);
        } finally {
            Duration duration = Duration.ofNanos(System.nanoTime() - start);
            String line = format.line(request, response.getStatus(), duration);
            if (duration.compareTo(slow) > 0) {
                log.warn(line);
            } else {
                log.info(line);
            }
        }
    }
    // #endregion filter
}
