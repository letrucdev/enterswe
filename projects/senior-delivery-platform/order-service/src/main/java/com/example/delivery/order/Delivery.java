package com.example.delivery.order;

import java.time.Instant;

public record Delivery(
        Long id,
        long version,
        String code,
        String customerId,
        String zone,
        String pickupAddress,
        String dropoffAddress,
        long fee,
        DeliveryStatus status,
        CloseReason closeReason,
        String courierId,
        String courierName,
        Instant createdAt,
        Instant assignedAt,
        Instant pickedUpAt,
        Instant closedAt) {
}
