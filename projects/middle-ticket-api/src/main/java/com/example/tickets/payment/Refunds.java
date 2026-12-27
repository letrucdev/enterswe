package com.example.tickets.payment;

import com.example.tickets.messaging.IncomingMessage;
import com.example.tickets.messaging.Topics;
import com.example.tickets.payment.Payments.Payment;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
class Refunds {

    private static final String CONSUMER = "payment";

    private final Payments payments;
    private final PaymentGateway gateway;
    private final PaymentService service;
    private final JsonMapper json;

    Refunds(Payments payments, PaymentGateway gateway, PaymentService service, JsonMapper json) {
        this.payments = payments;
        this.gateway = gateway;
        this.service = service;
        this.json = json;
    }

    // #region refund
    /**
     * Uses no inbox: the money moves outside our database, so no transaction can cover it. The status stops a repeat,
     * and the gateway's idempotency key covers a crash between the refund and the new status.
     */
    @KafkaListener(topics = Topics.ORDERS, groupId = CONSUMER)
    void on(ConsumerRecord<String, String> record) {
        IncomingMessage message = IncomingMessage.of(record);
        if (!"OrderRefundDue".equals(message.type())) {
            return;
        }
        Long orderId = json.readValue(message.payload(), RefundDue.class).orderId();
        Payment payment = payments.findByOrder(orderId)
                .orElseThrow(() -> new IllegalArgumentException("No payment for order " + orderId));
        if ("SUCCEEDED".equals(payment.status())) {
            gateway.refund(orderId, payment.providerRef(), payment.amount());
            service.refunded(orderId);
        }
    }
    // #endregion refund

    record RefundDue(Long orderId) {
    }
}
