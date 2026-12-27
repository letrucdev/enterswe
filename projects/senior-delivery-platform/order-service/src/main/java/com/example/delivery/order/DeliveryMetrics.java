package com.example.delivery.order;

import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.binder.MeterBinder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.simple.JdbcClient;

@Configuration(proxyBeanMethods = false)
class DeliveryMetrics {

    /** Customers in this state wait for their money, so a high number needs a human. */
    @Bean
    MeterBinder cancellingDeliveries(JdbcClient jdbc) {
        return registry -> Gauge.builder("delivery.cancelling", () -> jdbc.sql(
                                "SELECT count(*) FROM delivery WHERE status = 'CANCELLING'")
                        .query(Long.class)
                        .single())
                .description("Deliveries waiting for dispatch-service to confirm a cancellation")
                .register(registry);
    }
}
