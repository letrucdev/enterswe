package com.example.tickets.ticketing;

import com.example.tickets.messaging.Inbox;
import com.example.tickets.messaging.IncomingMessage;
import com.example.tickets.messaging.Topics;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
class TicketIssuer {

    private static final Logger log = LoggerFactory.getLogger(TicketIssuer.class);
    private static final String CONSUMER = "ticketing";

    private final Inbox inbox;
    private final Tickets tickets;
    private final JsonMapper json;

    TicketIssuer(Inbox inbox, Tickets tickets, JsonMapper json) {
        this.inbox = inbox;
        this.tickets = tickets;
        this.json = json;
    }

    @KafkaListener(topics = Topics.ORDERS, groupId = CONSUMER)
    void on(ConsumerRecord<String, String> record) {
        IncomingMessage message = IncomingMessage.of(record);
        if (!"OrderPaid".equals(message.type())) {
            return;
        }
        inbox.handleOnce(CONSUMER, message, () -> {
            PaidOrder order = json.readValue(message.payload(), PaidOrder.class);
            for (int seat = 1; seat <= order.quantity(); seat++) {
                tickets.issue(order.orderId(), seat, order.customerId());
            }
            log.info("Issued {} tickets for order {}", order.quantity(), order.orderId());
        });
    }

    record PaidOrder(Long orderId, String customerId, int quantity) {
    }
}
