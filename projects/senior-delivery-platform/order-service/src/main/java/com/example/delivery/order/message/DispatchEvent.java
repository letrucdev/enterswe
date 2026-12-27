package com.example.delivery.order.message;

import java.time.Instant;

/** What dispatch-service tells us. Only the fields this service needs. */
public sealed interface DispatchEvent {

    long deliveryId();

    record CourierAssigned(long deliveryId, String courierId, String courierName, Instant at)
            implements DispatchEvent {
    }

    record ParcelPickedUp(long deliveryId, String courierId, String courierName, Instant at)
            implements DispatchEvent {
    }

    record ParcelDelivered(long deliveryId, Instant at) implements DispatchEvent {
    }

    record DispatchReleased(long deliveryId) implements DispatchEvent {
    }
}
