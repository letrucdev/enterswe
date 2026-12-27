package com.example.cafe.cardreport;

import com.example.cafe.examples.giftcard.CardEvent.Issued;
import com.example.cafe.examples.giftcard.CardEvent.Refunded;
import com.example.cafe.examples.giftcard.CardEvent.Spent;
import com.example.cafe.examples.giftcard.CardEvents;
import com.example.cafe.examples.giftcard.CardEvents.Stored;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** How much was paid with gift cards on each day. */
@Component
class CardSpending {

    private static final String NAME = "card_spending";
    private static final int BATCH = 500;
    private static final ZoneId CAFE_TIME = ZoneId.of("Asia/Ho_Chi_Minh");

    private final JdbcClient jdbc;
    private final CardEvents events;

    CardSpending(JdbcClient jdbc, CardEvents events) {
        this.jdbc = jdbc;
        this.events = events;
    }

    // #region catchup
    /** The numbers and the position are stored together, so an event counts exactly once. */
    @Transactional
    int catchUp() {
        jdbc.sql("INSERT INTO projection_position (name, position) VALUES (?, 0) ON CONFLICT DO NOTHING")
                .param(NAME)
                .update();
        // The lock keeps a second server from counting the same events.
        long position = jdbc.sql("SELECT position FROM projection_position WHERE name = ? FOR UPDATE")
                .param(NAME)
                .query(Long.class)
                .single();
        List<Stored> batch = events.after(position, BATCH);
        batch.forEach(this::count);
        if (!batch.isEmpty()) {
            jdbc.sql("UPDATE projection_position SET position = ? WHERE name = ?")
                    .params(batch.getLast().position(), NAME)
                    .update();
        }
        return batch.size();
    }

    private void count(Stored stored) {
        long amount = switch (stored.event()) {
            case Issued issued -> 0;
            case Spent spent -> spent.amount();
            case Refunded refunded -> -refunded.amount();
        };
        jdbc.sql("""
                INSERT INTO card_spending (day, amount) VALUES (?, ?)
                ON CONFLICT (day) DO UPDATE SET amount = card_spending.amount + excluded.amount
                """)
                .params(LocalDate.ofInstant(stored.occurredAt(), CAFE_TIME), amount)
                .update();
    }
    // #endregion catchup

    // #region rebuild
    /** After a change in {@link #count}: forget everything and read the history again. */
    @Transactional
    void startOver() {
        jdbc.sql("UPDATE projection_position SET position = 0 WHERE name = ?").param(NAME).update();
        jdbc.sql("DELETE FROM card_spending").update();
    }
    // #endregion rebuild
}
