package com.example.cafe.bestseller;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.time.YearMonth;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
public class BestSellerReport {

    private final JdbcClient jdbc;
    private final Clock clock;

    public BestSellerReport(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    public List<BestSeller> top(YearMonth month, int limit) {
        return jdbc.sql("""
                SELECT d.name, sum(l.quantity) AS quantity, sum(l.quantity * l.unit_price) AS revenue
                FROM sale s
                JOIN sale_line l ON l.sale_id = s.id
                JOIN drink d ON d.id = l.drink_id
                WHERE s.status = 'PAID'
                  AND s.sold_at >= :start
                  AND s.sold_at < :end
                GROUP BY d.id, d.name
                ORDER BY quantity DESC, revenue DESC, d.id
                LIMIT :limit
                """)
                .param("start", startOf(month))
                .param("end", startOf(month.plusMonths(1)))
                .param("limit", limit)
                .query(BestSeller.class)
                .list();
    }

    private OffsetDateTime startOf(YearMonth month) {
        return month.atDay(1).atStartOfDay(clock.getZone()).toOffsetDateTime();
    }
}
