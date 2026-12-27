package com.example.requestlog;

import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;

/** Turns a finished request into one line. An application may bring its own. */
@FunctionalInterface
public interface RequestLogFormat {

    String line(HttpServletRequest request, int status, Duration duration);
}
