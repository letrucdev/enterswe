package com.example.cafe.examples.handover;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.core.KafkaTemplate;

/** The mistake that the lesson starts with. Not a bean: nothing in this project should use it. */
class RiskyPickup {

    private final JdbcClient jdbc;
    private final KafkaTemplate<String, String> kafka;

    RiskyPickup(JdbcClient jdbc, KafkaTemplate<String, String> kafka) {
        this.jdbc = jdbc;
        this.kafka = kafka;
    }

    // #region risky
    void place(String branch, String drink) {
        // Without a transaction around it, this row is committed at once.
        jdbc.sql("INSERT INTO pickup_order (branch, drink) VALUES (?, ?)")
                .params(branch, drink)
                .update();
        kafka.send("pickups", branch, drink).join();
    }
    // #endregion risky
}
