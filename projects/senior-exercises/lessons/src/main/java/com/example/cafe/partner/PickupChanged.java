package com.example.cafe.partner;

import java.time.Instant;

/** What the cafe needs to know: when to have the order ready. */
public record PickupChanged(long orderId, State state, Instant expectedAt) {

    public enum State {
        ON_THE_WAY,
        ARRIVED,
        GIVEN_UP
    }
}
