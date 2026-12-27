package com.example.cafe.examples.giftcard;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Repository
public class CardEvents {

    private static final int APPEND_LOCK = 4401;

    private final JdbcClient jdbc;
    private final JsonMapper json;
    private final Clock clock;

    CardEvents(JdbcClient jdbc, JsonMapper json, Clock clock) {
        this.jdbc = jdbc;
        this.json = json;
        this.clock = clock;
    }

    public record Stored(long position, Instant occurredAt, CardEvent event) {
    }

    List<CardEvent> of(String card) {
        return jdbc.sql("SELECT data FROM card_event WHERE card = ? ORDER BY version")
                .param(card)
                .query((row, n) -> json.readValue(row.getString("data"), CardEvent.class))
                .list();
    }

    // #region append
    /**
     * Fails with DuplicateKeyException when somebody else wrote after the caller read.
     *
     * <p>The lock lets positions become visible in their order. Without it, a reader could see 8, remember it, and
     * never see 7, which was committed later.
     */
    @Transactional
    public void append(String card, int seenVersion, CardEvent event) {
        jdbc.sql("SELECT pg_advisory_xact_lock(?)").param(APPEND_LOCK).query((row, n) -> 0).single();
        jdbc.sql("INSERT INTO card_event (card, version, type, data, occurred_at) VALUES (?, ?, ?, ?::jsonb, ?)")
                .params(card, seenVersion + 1, event.getClass().getSimpleName(),
                        json.writerFor(CardEvent.class).writeValueAsString(event), Timestamp.from(clock.instant()))
                .update();
    }
    // #endregion append

    // #region after
    public List<Stored> after(long position, int limit) {
        return jdbc.sql("""
                SELECT position, occurred_at, data FROM card_event
                WHERE position > ? ORDER BY position LIMIT ?
                """)
                .params(position, limit)
                .query((row, n) -> new Stored(
                        row.getLong("position"),
                        row.getTimestamp("occurred_at").toInstant(),
                        json.readValue(row.getString("data"), CardEvent.class)))
                .list();
    }
    // #endregion after
}
