package com.example.delivery.tracking.location;

import java.time.Instant;

/** @param position may be missing even when available: the courier has not sent one yet */
public record CourierLocation(Status status, Position position) {

    public enum Status {
        AVAILABLE,
        /** Nobody is carrying the parcel. */
        NOT_APPLICABLE,
        /** dispatch-service did not answer in time. The rest of the page is still right. */
        UNAVAILABLE
    }

    public record Position(double latitude, double longitude, Instant at) {
    }

    public static CourierLocation notApplicable() {
        return new CourierLocation(Status.NOT_APPLICABLE, null);
    }

    static CourierLocation unavailable() {
        return new CourierLocation(Status.UNAVAILABLE, null);
    }

    static CourierLocation available(Position position) {
        return new CourierLocation(Status.AVAILABLE, position);
    }
}
