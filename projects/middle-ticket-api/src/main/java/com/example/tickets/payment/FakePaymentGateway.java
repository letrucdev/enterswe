package com.example.tickets.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** For development, where no gateway exists. The README shows how to send the notification by hand. */
class FakePaymentGateway implements PaymentGateway {

    private static final Logger log = LoggerFactory.getLogger(FakePaymentGateway.class);

    @Override
    public Session createSession(Long orderId, long amount) {
        String ref = "fake-" + orderId;
        return new Session(ref, "https://pay.example.com/" + ref);
    }

    @Override
    public void refund(Long orderId, String paymentRef, long amount) {
        log.info("Order {} would be refunded now", orderId);
    }
}
