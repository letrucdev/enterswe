package com.example.delivery.tracking;

import java.time.Instant;

/** The fields of the message this service uses. Others are ignored. */
public record DeliveryChanged(
        long deliveryId,
        long version,
        String code,
        String status,
        String courierName,
        Instant placedAt,
        Instant assignedAt,
        Instant pickedUpAt,
        Instant closedAt,
        Instant changedAt) {
}
