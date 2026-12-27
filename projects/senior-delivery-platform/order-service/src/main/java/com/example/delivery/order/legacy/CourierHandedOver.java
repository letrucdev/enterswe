package com.example.delivery.order.legacy;

import java.time.Instant;

/** Sent once per courier at the handover. The job is the delivery the courier holds, or null. */
public record CourierHandedOver(
        String courierId,
        String name,
        String zone,
        boolean online,
        Double latitude,
        Double longitude,
        Instant locatedAt,
        HandedOverJob job) {

    public record HandedOverJob(
            long deliveryId,
            String code,
            String zone,
            String pickupAddress,
            String dropoffAddress,
            Instant placedAt,
            String status) {
    }
}
