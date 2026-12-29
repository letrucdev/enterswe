package com.example.cafe.examples.revenue;

import java.time.Clock;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
public class RevenueReport {

    private final JdbcClient jdbc;
    private final Clock clock;

    public RevenueReport(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    // #region daily
    /** Days without a sale appear too, because the list of days comes first and the sales join it. */
    public List<DailyRevenue> daily(LocalDate from, LocalDate to) {
        return jdbc.sql("""
                SELECT d.day::date AS day, count(s.id) AS sales, coalesce(sum(s.total), 0) AS total
                FROM generate_series(CAST(:from AS date), CAST(:to AS date), interval '1 day') AS d(day)
                LEFT JOIN sale s
                       ON (s.sold_at AT TIME ZONE :zone)::date = d.day::date
                      AND s.status = 'PAID'
                      AND s.sold_at >= :start
                      AND s.sold_at < :end
                GROUP BY d.day
                ORDER BY d.day
                """)
                .param("from", from)
                .param("to", to)
                .param("zone", clock.getZone().getId())
                .param("start", startOf(from))
                .param("end", startOf(to.plusDays(1)))
                .query(DailyRevenue.class)
                .list();
    }
    // #endregion daily

    // #region start-of
    private OffsetDateTime startOf(LocalDate day) {
        return day.atStartOfDay(clock.getZone()).toOffsetDateTime();
    }
    // #endregion start-of
}
