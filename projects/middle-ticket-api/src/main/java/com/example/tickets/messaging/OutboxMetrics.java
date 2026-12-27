package com.example.tickets.messaging;

import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** The age of the oldest waiting message says more than their number: it grows only when the relay is stuck. */
@Component
class OutboxMetrics {

    static final String OLDEST = "tickets.outbox.oldest.seconds";

    OutboxMetrics(MeterRegistry registry, JdbcClient jdbc) {
        Gauge.builder(OLDEST, () -> oldestAge(jdbc))
                .description("Age of the oldest message that has not been sent")
                .register(registry);
    }

    private static double oldestAge(JdbcClient jdbc) {
        return jdbc.sql("""
                SELECT coalesce(extract(epoch FROM now() - min(created_at)), 0)
                FROM outbox_message
                WHERE sent_at IS NULL
                """).query(Double.class).single();
    }
}
