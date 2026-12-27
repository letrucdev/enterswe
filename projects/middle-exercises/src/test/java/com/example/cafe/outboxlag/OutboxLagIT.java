package com.example.cafe.outboxlag;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import io.micrometer.core.instrument.MeterRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class OutboxLagIT extends IntegrationTest {

    @Autowired
    private MeterRegistry metrics;

    // #region lag
    @Test
    void theOldestUnsentMessageDecides() {
        assertThat(lag()).isZero();

        jdbc.sql("""
                INSERT INTO outbox_message (topic, message_key, payload, created_at, sent_at) VALUES
                    ('pickups', '1', '{}', now() - interval '1 hour', now()),
                    ('pickups', '2', '{}', now() - interval '90 seconds', NULL),
                    ('pickups', '3', '{}', now(), NULL)
                """).update();

        assertThat(lag()).isBetween(90.0, 100.0);
    }
    // #endregion lag

    private double lag() {
        return metrics.get(OutboxLag.NAME).gauge().value();
    }
}
