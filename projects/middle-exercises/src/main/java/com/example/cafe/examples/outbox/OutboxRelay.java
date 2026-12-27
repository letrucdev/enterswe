package com.example.cafe.examples.outbox;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class OutboxRelay {

    private static final long LOCK_ID = 42;

    private final JdbcClient jdbc;
    private final KafkaTemplate<String, String> kafka;

    OutboxRelay(JdbcClient jdbc, KafkaTemplate<String, String> kafka) {
        this.jdbc = jdbc;
        this.kafka = kafka;
    }

    // #region relay
    /**
     * Sends first, marks afterwards. A crash in between sends the message again, but never loses it. A failed send
     * throws, so nothing is marked and the next run tries again.
     */
    @Transactional
    public int relay() {
        // Another server is sending. The lock ends with the transaction.
        if (!jdbc.sql("SELECT pg_try_advisory_xact_lock(?)").param(LOCK_ID).query(Boolean.class).single()) {
            return 0;
        }
        List<Waiting> batch = jdbc.sql("""
                SELECT id, topic, message_key, payload
                FROM outbox_message
                WHERE sent_at IS NULL
                ORDER BY id
                LIMIT 100
                """).query(Waiting.class).list();
        for (Waiting message : batch) {
            kafka.send(message.topic(), message.messageKey(), message.payload()).join();
            jdbc.sql("UPDATE outbox_message SET sent_at = now() WHERE id = ?").param(message.id()).update();
        }
        return batch.size();
    }
    // #endregion relay

    record Waiting(long id, String topic, String messageKey, String payload) {
    }
}
