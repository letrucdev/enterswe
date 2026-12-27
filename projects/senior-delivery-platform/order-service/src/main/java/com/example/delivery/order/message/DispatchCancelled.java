package com.example.delivery.order.message;

/** Command: stop, unless the parcel has been picked up. Answered with DispatchReleased or ParcelPickedUp. */
public record DispatchCancelled(long deliveryId) {
}
