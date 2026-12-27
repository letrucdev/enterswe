package com.example.delivery.order.message;

import com.example.delivery.order.DeliveryService;
import com.example.delivery.order.message.DispatchEvent.CourierAssigned;
import com.example.delivery.order.message.DispatchEvent.DispatchReleased;
import com.example.delivery.order.message.DispatchEvent.ParcelDelivered;
import com.example.delivery.order.message.DispatchEvent.ParcelPickedUp;
import com.example.platform.messaging.Inbox;
import com.example.platform.messaging.IncomingMessage;
import java.util.Map;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
public class DispatchEventListener {

    private static final Map<String, Class<? extends DispatchEvent>> TYPES = Map.of(
            "CourierAssigned", CourierAssigned.class,
            "ParcelPickedUp", ParcelPickedUp.class,
            "ParcelDelivered", ParcelDelivered.class,
            "DispatchReleased", DispatchReleased.class);

    private final Inbox inbox;
    private final JsonMapper json;
    private final DeliveryService deliveries;

    DispatchEventListener(Inbox inbox, JsonMapper json, DeliveryService deliveries) {
        this.inbox = inbox;
        this.json = json;
        this.deliveries = deliveries;
    }

    @KafkaListener(topics = Topics.DISPATCH_EVENTS)
    void receive(ConsumerRecord<String, String> record) {
        handle(IncomingMessage.of(record));
    }

    public void handle(IncomingMessage message) {
        Class<? extends DispatchEvent> type = TYPES.get(message.type());
        // The sender may add new types at any time. Those are not for us.
        if (type != null) {
            DispatchEvent event = json.readValue(message.payload(), type);
            inbox.handleOnce("saga", message, () -> deliveries.on(event));
        }
    }
}
