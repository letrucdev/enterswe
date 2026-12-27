package com.example.cafe.examples.outbox;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Component
public class Outbox {

    private final JdbcClient jdbc;
    private final JsonMapper json;

    Outbox(JdbcClient jdbc, JsonMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    // #region add
    /** MANDATORY: fails when the caller has no transaction, because then the message could be lost. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void add(String topic, Object key, Object event) {
        jdbc.sql("INSERT INTO outbox_message (topic, message_key, payload) VALUES (?, ?, ?)")
                .params(topic, key.toString(), json.writeValueAsString(event))
                .update();
    }
    // #endregion add
}
