package com.example.cafe.examples.basics;

import java.time.Duration;
import java.time.LocalTime;

// #region record
public record Shift(String employee, Role role, LocalTime start, LocalTime end) {

    public Shift {
        if (!start.isBefore(end)) {
            throw new IllegalArgumentException("Giờ bắt đầu phải trước giờ kết thúc");
        }
    }

    public Duration length() {
        return Duration.between(start, end);
    }
}
// #endregion record
