package com.example.tickets.ordering;

import com.example.tickets.messaging.Inbox;
import com.example.tickets.messaging.IncomingMessage;
import com.example.tickets.messaging.Outbox;
import com.example.tickets.messaging.Topics;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
class PaymentResults {

    private static final Logger log = LoggerFactory.getLogger(PaymentResults.class);
    private static final String CONSUMER = "ordering";

    private final Inbox inbox;
    private final Outbox outbox;
    private final OrderRepository orders;
    private final JsonMapper json;

    PaymentResults(Inbox inbox, Outbox outbox, OrderRepository orders, JsonMapper json) {
        this.inbox = inbox;
        this.outbox = outbox;
        this.orders = orders;
        this.json = json;
    }

    // #region listen
    @KafkaListener(topics = Topics.PAYMENTS, groupId = CONSUMER)
    void on(ConsumerRecord<String, String> record) {
        IncomingMessage message = IncomingMessage.of(record);
        inbox.handleOnce(CONSUMER, message, () -> {
            switch (message.type()) {
                case "PaymentSucceeded" -> paymentSucceeded(orderOf(message));
                case "PaymentRefunded" -> orderOf(message).refunded();
                default -> log.debug("Ignored {}", message.type());
            }
        });
    }

    private void paymentSucceeded(TicketOrder order) {
        Object next = order.acceptPayment()
                ? new OrderPaid(order.getId(), order.getCustomerId(), order.getQuantity())
                : new OrderRefundDue(order.getId());
        outbox.add(Topics.ORDERS, order.getId(), next);
        log.info("Payment for order {} arrived, order is now {}", order.getId(), order.getStatus());
    }
    // #endregion listen

    private TicketOrder orderOf(IncomingMessage message) {
        Long orderId = json.readValue(message.payload(), PaymentResult.class).orderId();
        return orders.findWithLockById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Unknown order " + orderId));
    }

    /** The part of the message this module reads. */
    record PaymentResult(Long orderId) {
    }

    record OrderPaid(Long orderId, String customerId, int quantity) {
    }

    record OrderRefundDue(Long orderId) {
    }
}
