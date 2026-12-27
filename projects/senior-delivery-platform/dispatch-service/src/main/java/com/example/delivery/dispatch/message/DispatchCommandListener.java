package com.example.delivery.dispatch.message;

import com.example.delivery.dispatch.JobService;
import com.example.delivery.dispatch.message.DispatchCommand.CourierHandedOver;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchCancelled;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchRequested;
import com.example.platform.messaging.Inbox;
import com.example.platform.messaging.IncomingMessage;
import java.util.Map;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
public class DispatchCommandListener {

    private static final Map<String, Class<? extends DispatchCommand>> TYPES = Map.of(
            "DispatchRequested", DispatchRequested.class,
            "DispatchCancelled", DispatchCancelled.class,
            "CourierHandedOver", CourierHandedOver.class);

    private final Inbox inbox;
    private final JsonMapper json;
    private final JobService jobs;

    DispatchCommandListener(Inbox inbox, JsonMapper json, JobService jobs) {
        this.inbox = inbox;
        this.json = json;
        this.jobs = jobs;
    }

    @KafkaListener(topics = "dispatch-commands")
    void receive(ConsumerRecord<String, String> record) {
        handle(IncomingMessage.of(record));
    }

    public void handle(IncomingMessage message) {
        Class<? extends DispatchCommand> type = TYPES.get(message.type());
        if (type == null) {
            // A command nobody carries out must not disappear silently. It ends up in dispatch-commands-dlt.
            throw new IllegalArgumentException("Unknown command " + message.type());
        }
        DispatchCommand command = json.readValue(message.payload(), type);
        inbox.handleOnce("jobs", message, () -> jobs.on(command));
    }
}
