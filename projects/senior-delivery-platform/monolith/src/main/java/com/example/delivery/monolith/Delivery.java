package com.example.delivery.monolith;

import java.time.Instant;

record Delivery(
        Long id,
        String code,
        String customerId,
        String zone,
        String pickupAddress,
        String dropoffAddress,
        long fee,
        String status,
        String closeReason,
        String courierName,
        Instant createdAt) {
}
