package com.example.cafe.outboxlag;

import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

// #region gauge
/** Seconds the oldest message has been waiting. Grows only when the relay is stuck, not when the cafe is busy. */
@Component
class OutboxLag {

    static final String NAME = "cafe.outbox.lag";

    OutboxLag(MeterRegistry metrics, JdbcClient jdbc) {
        Gauge.builder(NAME, () -> jdbc.sql("""
                        SELECT coalesce(extract(epoch FROM now() - min(created_at)), 0)
                        FROM outbox_message
                        WHERE sent_at IS NULL
                        """).query(Double.class).single())
                .baseUnit("seconds")
                .register(metrics);
    }
}
// #endregion gauge
