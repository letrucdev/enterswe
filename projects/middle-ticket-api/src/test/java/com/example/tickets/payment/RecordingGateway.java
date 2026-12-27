package com.example.tickets.payment;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.web.client.ResourceAccessException;

/** Remembers refunds. Can fail a few times first. */
class RecordingGateway implements PaymentGateway {

    final List<Long> refunds = new CopyOnWriteArrayList<>();
    final AtomicInteger refundFailures = new AtomicInteger();

    @Override
    public Session createSession(Long orderId, long amount) {
        return new Session("ref-" + orderId, "https://pay.example.com/ref-" + orderId);
    }

    @Override
    public void refund(Long orderId, String paymentRef, long amount) {
        if (refundFailures.getAndUpdate(left -> Math.max(0, left - 1)) > 0) {
            throw new ResourceAccessException("no answer");
        }
        refunds.add(orderId);
    }
}
