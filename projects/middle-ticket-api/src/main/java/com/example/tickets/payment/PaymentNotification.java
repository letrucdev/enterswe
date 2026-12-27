package com.example.tickets.payment;

import java.util.Objects;

record PaymentNotification(String id, String paymentRef, String status, long amount) {

    PaymentNotification {
        Objects.requireNonNull(id);
        Objects.requireNonNull(paymentRef);
        Objects.requireNonNull(status);
    }

    boolean succeeded() {
        return "SUCCEEDED".equals(status);
    }
}
