package com.example.tickets.catalog;

import com.example.tickets.shared.Page;
import com.example.tickets.shared.SqlTime;
import java.time.Clock;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class EventSearch {

    private final JdbcClient jdbc;
    private final Clock clock;

    EventSearch(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    // #region search
    /** Continues after the last row the client saw, so page 1000 costs the same as page 1. */
    Page<EventSummary> upcoming(String keyword, EventCursor after, int size) {
        EventCursor start = after != null ? after : new EventCursor(clock.instant(), 0);
        List<EventSummary> rows = jdbc.sql("""
                SELECT id, name, venue, starts_at
                FROM event
                WHERE status = 'PUBLISHED'
                  AND (starts_at, id) > (:startsAt, :id)
                  AND (:keyword = '' OR search @@ websearch_to_tsquery('simple', unaccent(:keyword)))
                ORDER BY starts_at, id
                LIMIT :limit
                """)
                .param("startsAt", SqlTime.of(start.startsAt()))
                .param("id", start.id())
                .param("keyword", keyword.strip())
                .param("limit", size + 1)
                .query((row, index) -> new EventSummary(
                        row.getLong("id"),
                        row.getString("name"),
                        row.getString("venue"),
                        row.getObject("starts_at", OffsetDateTime.class).toInstant()))
                .list();
        return Page.of(rows, size, last -> new EventCursor(last.startsAt(), last.id()).toString());
    }
    // #endregion search

    record EventCursor(Instant startsAt, long id) {

        /** Spring calls this for the request parameter. An invalid text becomes a 400. */
        public static EventCursor valueOf(String text) {
            int split = text.lastIndexOf('_');
            if (split < 0) {
                throw new IllegalArgumentException("Not a cursor");
            }
            try {
                return new EventCursor(
                        Instant.parse(text.substring(0, split)), Long.parseLong(text.substring(split + 1)));
            } catch (DateTimeException ex) {
                throw new IllegalArgumentException("Not a cursor", ex);
            }
        }

        @Override
        public String toString() {
            return startsAt + "_" + id;
        }
    }
}
