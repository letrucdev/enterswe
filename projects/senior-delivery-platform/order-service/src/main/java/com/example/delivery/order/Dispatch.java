package com.example.delivery.order;

/** Whoever looks for couriers. The saga does not know whether that is this application or another one. */
public interface Dispatch {

    void request(Delivery delivery);

    /** @return true when the courier is free now, false when the answer comes later as a message */
    boolean release(Delivery delivery);
}
