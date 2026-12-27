package com.example.cafe.beans;

import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class BeanStock {

    /** A group of its own: this consumer gets every message, whatever the other consumers do. */
    private static final String CONSUMER = "bean-stock";

    private final JdbcClient jdbc;

    BeanStock(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region listen
    @KafkaListener(topics = "sales", groupId = CONSUMER)
    @Transactional
    public void on(BeansUsed used) {
        int added = jdbc.sql("INSERT INTO processed_message (consumer, message_id) VALUES (?, ?) ON CONFLICT DO NOTHING")
                .params(CONSUMER, used.id())
                .update();
        if (added == 0) {
            return;
        }
        int changed = jdbc.sql("UPDATE bean_stock SET grams = grams - ? WHERE bean = ? AND grams >= ?")
                .params(used.grams(), used.bean(), used.grams())
                .update();
        if (changed == 0) {
            // Rolls the note back as well, so the message can be handled again after the stock is corrected.
            throw new IllegalStateException("Not enough " + used.bean());
        }
    }

    /** The same message as SalePaid, but only the fields this consumer needs. */
    public record BeansUsed(UUID id, String bean, int grams) {
    }
    // #endregion listen
}
