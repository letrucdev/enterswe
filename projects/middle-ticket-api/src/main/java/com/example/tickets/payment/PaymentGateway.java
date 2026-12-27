package com.example.tickets.payment;

/** The outside service that takes the money. Both calls may be repeated: the same order gives the same result. */
interface PaymentGateway {

    Session createSession(Long orderId, long amount);

    void refund(Long orderId, String paymentRef, long amount);

    record Session(String paymentRef, String payUrl) {
    }
}
