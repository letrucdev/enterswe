package com.example.tickets.messaging;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Lets a repeated message have an effect only once. */
@Component
public class Inbox {

    private static final Logger log = LoggerFactory.getLogger(Inbox.class);

    private final JdbcClient jdbc;

    Inbox(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region once
    /** The note and the work commit together. If the work fails, the note is gone too and the message can return. */
    @Transactional
    public void handleOnce(String consumer, IncomingMessage message, Runnable work) {
        int added = jdbc.sql("""
                INSERT INTO processed_message (consumer, message_id) VALUES (?, ?)
                ON CONFLICT DO NOTHING
                """).params(consumer, message.id()).update();
        if (added == 0) {
            log.info("{} skipped a repeated {}", consumer, message.type());
            return;
        }
        work.run();
    }
    // #endregion once
}
