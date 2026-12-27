package com.example.cafe.examples.report;

import com.example.cafe.examples.sales.SaleClosed;
import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
public class DailyRevenue {

    private static final ZoneId CAFE_TIME = ZoneId.of("Asia/Ho_Chi_Minh");

    private final JdbcClient jdbc;

    DailyRevenue(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region listen
    /** Runs in the transaction of the sale: both are stored or none. */
    @EventListener
    void on(SaleClosed sale) {
        jdbc.sql("""
                INSERT INTO daily_revenue (day, amount) VALUES (?, ?)
                ON CONFLICT (day) DO UPDATE SET amount = daily_revenue.amount + excluded.amount
                """)
                .params(LocalDate.ofInstant(sale.closedAt(), CAFE_TIME), sale.amount())
                .update();
    }
    // #endregion listen

    public long of(LocalDate day) {
        return jdbc.sql("SELECT amount FROM daily_revenue WHERE day = ?").param(day).query(Long.class).optional()
                .orElse(0L);
    }
}
