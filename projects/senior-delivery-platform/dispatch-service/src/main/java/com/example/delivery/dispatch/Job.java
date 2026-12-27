package com.example.delivery.dispatch;

/** A delivery as its courier sees it. */
public record Job(
        Long deliveryId, String code, String zone, String pickupAddress, String dropoffAddress, String status) {
}
