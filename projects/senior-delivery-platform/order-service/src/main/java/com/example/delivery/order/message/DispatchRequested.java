package com.example.delivery.order.message;

import java.time.Instant;

/** Command: find a courier, and keep looking until told to stop. */
public record DispatchRequested(
        long deliveryId, String code, String zone, String pickupAddress, String dropoffAddress, Instant placedAt) {
}
