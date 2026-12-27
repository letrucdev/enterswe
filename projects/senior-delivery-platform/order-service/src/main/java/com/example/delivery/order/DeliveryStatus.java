package com.example.delivery.order;

public enum DeliveryStatus {

    PLACED,
    ASSIGNED,
    PICKED_UP,
    DELIVERED,
    /** We asked to stop and do not know yet whether the courier already has the parcel. */
    CANCELLING,
    CANCELLED
}
