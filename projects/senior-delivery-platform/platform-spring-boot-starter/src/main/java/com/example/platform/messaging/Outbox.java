package com.example.platform.messaging;

import io.micrometer.tracing.Tracer;
import io.micrometer.tracing.propagation.Propagator;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

/** Writes a message next to the data it is about. {@link OutboxRelay} sends it later. */
public class Outbox {

    static final String TRACE_HEADER = "traceparent";

    private final JdbcClient jdbc;
    private final JsonMapper json;
    private final Tracer tracer;
    private final Propagator propagator;

    Outbox(JdbcClient jdbc, JsonMapper json, Tracer tracer, Propagator propagator) {
        this.jdbc = jdbc;
        this.json = json;
        this.tracer = tracer;
        this.propagator = propagator;
    }

    /** The simple name of the message class becomes the type of the message. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void add(String topic, Object key, Object message) {
        jdbc.sql("""
                INSERT INTO outbox_message (message_id, topic, message_key, type, payload, traceparent)
                VALUES (?, ?, ?, ?, ?, ?)
                """)
                .params(
                        UUID.randomUUID(),
                        topic,
                        key.toString(),
                        message.getClass().getSimpleName(),
                        json.writeValueAsString(message),
                        currentTrace())
                .update();
    }

    private String currentTrace() {
        if (tracer.currentSpan() == null) {
            return null;
        }
        Map<String, String> carrier = new HashMap<>();
        propagator.inject(tracer.currentSpan().context(), carrier, Map::put);
        return carrier.get(TRACE_HEADER);
    }
}
