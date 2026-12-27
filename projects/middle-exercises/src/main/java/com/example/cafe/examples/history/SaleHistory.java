package com.example.cafe.examples.history;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class SaleHistory {

    private static final Position START = new Position(Instant.parse("9999-01-01T00:00:00Z"), Long.MAX_VALUE);

    private final JdbcClient jdbc;

    SaleHistory(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region keyset
    /** Newest first. Pass the position of the last sale to get the next page, or null for the first one. */
    List<Sale> after(String branch, Position last, int size) {
        Position start = last == null ? START : last;
        return jdbc.sql("""
                SELECT id, drink, amount, paid_at
                FROM sale
                WHERE branch = :branch AND (paid_at, id) < (:paidAt, :id)
                ORDER BY paid_at DESC, id DESC
                LIMIT :size
                """)
                .param("branch", branch)
                .param("paidAt", start.paidAt().atOffset(ZoneOffset.UTC))
                .param("id", start.id())
                .param("size", size)
                .query((row, index) -> new Sale(
                        row.getLong("id"),
                        row.getString("drink"),
                        row.getLong("amount"),
                        row.getObject("paid_at", OffsetDateTime.class).toInstant()))
                .list();
    }
    // #endregion keyset

    /** Reads and throws away every row before the page. Lesson 11 compares the two. */
    List<Sale> page(String branch, int page, int size) {
        return jdbc.sql("""
                SELECT id, drink, amount, paid_at
                FROM sale
                WHERE branch = ?
                ORDER BY paid_at DESC, id DESC
                LIMIT ? OFFSET ?
                """).params(branch, size, (long) page * size)
                .query((row, index) -> new Sale(
                        row.getLong("id"),
                        row.getString("drink"),
                        row.getLong("amount"),
                        row.getObject("paid_at", OffsetDateTime.class).toInstant()))
                .list();
    }

    record Position(Instant paidAt, long id) {
    }

    record Sale(long id, String drink, long amount, Instant paidAt) {
    }
}
