package com.example.delivery.dispatch.message;

import java.time.Instant;

/** What order-service asks for. */
public sealed interface DispatchCommand {

    record DispatchRequested(
            long deliveryId, String code, String zone, String pickupAddress, String dropoffAddress, Instant placedAt)
            implements DispatchCommand {
    }

    record DispatchCancelled(long deliveryId) implements DispatchCommand {
    }

    /** Only during the migration: a courier of the old application, with the delivery they hold or null. */
    record CourierHandedOver(
            String courierId,
            String name,
            String zone,
            boolean online,
            Double latitude,
            Double longitude,
            Instant locatedAt,
            HandedOverJob job)
            implements DispatchCommand {
    }

    record HandedOverJob(
            long deliveryId,
            String code,
            String zone,
            String pickupAddress,
            String dropoffAddress,
            Instant placedAt,
            String status) {
    }
}
