package com.example.delivery.tracking;

import com.example.platform.messaging.IncomingMessage;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import java.time.Clock;
import java.time.Duration;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
public class DeliveryChangedListener {

    /** The limit of the SLO, so the share of messages below it can be counted. */
    private static final Duration FRESH = Duration.ofSeconds(5);

    private final JsonMapper json;
    private final Trackings trackings;
    private final Clock clock;
    private final Timer delay;

    DeliveryChangedListener(JsonMapper json, Trackings trackings, Clock clock, MeterRegistry meters) {
        this.json = json;
        this.trackings = trackings;
        this.clock = clock;
        this.delay = Timer.builder("tracking.delay")
                .description("From the change of a delivery until the tracking page shows it")
                .serviceLevelObjectives(Duration.ofSeconds(1), FRESH, Duration.ofSeconds(30))
                .register(meters);
    }

    @KafkaListener(topics = "delivery-events")
    void receive(ConsumerRecord<String, String> record) {
        handle(IncomingMessage.of(record));
    }

    public void handle(IncomingMessage message) {
        if (message.type().equals("DeliveryChanged")) {
            DeliveryChanged event = json.readValue(message.payload(), DeliveryChanged.class);
            trackings.save(event);
            delay.record(Duration.between(event.changedAt(), clock.instant()));
        }
    }
}
