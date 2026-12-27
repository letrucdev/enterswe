package com.example.delivery.order;

import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.binder.MeterBinder;
import java.time.Clock;
import java.time.ZoneOffset;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.simple.JdbcClient;

@Configuration(proxyBeanMethods = false)
class DeliveryMetrics {

    /** Customers in this state wait for their money. */
    @Bean
    MeterBinder cancellingDeliveries(JdbcClient jdbc) {
        return registry -> Gauge.builder("delivery.cancelling", () -> jdbc.sql(
                                "SELECT count(*) FROM delivery WHERE status = 'CANCELLING'")
                        .query(Long.class)
                        .single())
                .description("Deliveries waiting for dispatch-service to confirm a cancellation")
                .register(registry);
    }

    // #region oldest
    /** Measured here and not at dispatch-service, so it also grows while that service is down. */
    @Bean
    MeterBinder oldestCancellation(JdbcClient jdbc, Clock clock) {
        return registry -> Gauge.builder("delivery.cancelling.oldest", () -> jdbc.sql("""
                                SELECT coalesce(extract(epoch FROM ? - min(cancelling_at)), 0)
                                FROM delivery
                                WHERE status = 'CANCELLING'
                                """)
                        .param(clock.instant().atOffset(ZoneOffset.UTC))
                        .query(Double.class)
                        .single())
                .baseUnit("seconds")
                .description("How long the oldest cancellation has been waiting")
                .register(registry);
    }
    // #endregion oldest
}
