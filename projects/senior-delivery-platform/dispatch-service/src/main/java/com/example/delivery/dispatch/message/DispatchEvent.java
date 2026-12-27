package com.example.delivery.dispatch.message;

import java.time.Instant;

/** What happened to a job. The key of the message is the delivery, so these stay in order. */
public sealed interface DispatchEvent {

    String TOPIC = "dispatch-events";

    long deliveryId();

    record CourierAssigned(long deliveryId, String courierId, String courierName, Instant at)
            implements DispatchEvent {
    }

    record ParcelPickedUp(long deliveryId, String courierId, String courierName, Instant at)
            implements DispatchEvent {
    }

    record ParcelDelivered(long deliveryId, String courierId, Instant at) implements DispatchEvent {
    }

    /** The answer to DispatchCancelled: nobody works on it any more. */
    record DispatchReleased(long deliveryId, Instant at) implements DispatchEvent {
    }
}
