package com.example.cafe.examples.revenue;

import java.time.LocalDate;

public record DailyRevenue(LocalDate day, long sales, long total) {
}
