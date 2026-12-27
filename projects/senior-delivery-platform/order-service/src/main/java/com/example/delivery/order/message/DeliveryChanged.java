package com.example.delivery.order.message;

import java.time.Instant;

/** The complete public state of a delivery. A higher version replaces a lower one. No address, no customer, no money. */
public record DeliveryChanged(
        long deliveryId,
        long version,
        String code,
        String status,
        String closeReason,
        String courierId,
        String courierName,
        Instant placedAt,
        Instant assignedAt,
        Instant pickedUpAt,
        Instant closedAt,
        Instant changedAt) {
}
