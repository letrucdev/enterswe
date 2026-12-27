package com.example.cafe.birthday;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class BirthdayCoupons {

    private final JdbcClient jdbc;
    private final Clock clock;
    private volatile Instant lastRun;

    public BirthdayCoupons(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
        this.lastRun = clock.instant();
    }

    // #region give
    /** The primary key (customer_id, year) decides who already has a coupon, not a check in Java. */
    @Scheduled(cron = "${cafe.birthday-cron}", zone = "${cafe.time-zone}")
    public int giveToday() {
        LocalDate today = LocalDate.now(clock);
        int given = jdbc.sql("""
                INSERT INTO birthday_coupon (customer_id, year)
                SELECT id, :year
                FROM customer
                WHERE extract(MONTH FROM birthday) = :month AND extract(DAY FROM birthday) = :day
                ON CONFLICT DO NOTHING
                """)
                .param("year", today.getYear())
                .param("month", today.getMonthValue())
                .param("day", today.getDayOfMonth())
                .update();
        lastRun = clock.instant();
        return given;
    }
    // #endregion give

    public Instant lastRun() {
        return lastRun;
    }
}
