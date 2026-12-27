package com.example.tickets.payment;

import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class Payments {

    private final JdbcClient jdbc;

    Payments(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** Two parallel requests for one order got the same session from the gateway, so the second insert is not needed. */
    void add(Long orderId, PaymentGateway.Session session, long amount) {
        jdbc.sql("""
                INSERT INTO payment (order_id, provider_ref, pay_url, amount) VALUES (?, ?, ?, ?)
                ON CONFLICT (order_id) DO NOTHING
                """).params(orderId, session.paymentRef(), session.payUrl(), amount).update();
    }

    Optional<Payment> findByOrder(Long orderId) {
        return jdbc.sql("SELECT order_id, provider_ref, pay_url, amount, status FROM payment WHERE order_id = ?")
                .param(orderId)
                .query(Payment.class)
                .optional();
    }

    Optional<Payment> findByRef(String providerRef) {
        return jdbc.sql("SELECT order_id, provider_ref, pay_url, amount, status FROM payment WHERE provider_ref = ?")
                .param(providerRef)
                .query(Payment.class)
                .optional();
    }

    /** @return whether this call made the change */
    boolean change(Long orderId, String from, String to) {
        return jdbc.sql("UPDATE payment SET status = ? WHERE order_id = ? AND status = ?")
                .params(to, orderId, from)
                .update() == 1;
    }

    /** @return false when this notification was handled before */
    boolean remember(String notificationId) {
        return jdbc.sql("INSERT INTO payment_notification (id) VALUES (?) ON CONFLICT DO NOTHING")
                .param(notificationId)
                .update() == 1;
    }

    record Payment(Long orderId, String providerRef, String payUrl, long amount, String status) {
    }
}
