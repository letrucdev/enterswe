package com.example.delivery.order;

import java.time.Clock;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Every instance runs it. The update in {@link DeliveryService#giveUp} lets only one of them win. */
@Component
public class DeliveryExpiry {

    private static final int BATCH = 200;

    private final Deliveries deliveries;
    private final DeliveryService service;
    private final DeliveryProperties properties;
    private final Clock clock;

    DeliveryExpiry(Deliveries deliveries, DeliveryService service, DeliveryProperties properties, Clock clock) {
        this.deliveries = deliveries;
        this.service = service;
        this.properties = properties;
        this.clock = clock;
    }

    /** One transaction per delivery. A long one would hold many locks and could deadlock with customers. */
    @Scheduled(fixedDelayString = "1s")
    public void run() {
        deliveries.placedBefore(clock.instant().minus(properties.searchLimit()), BATCH).forEach(service::giveUp);
    }
}
