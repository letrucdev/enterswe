package com.example.cafe.examples.outbox;

import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** The tests switch this off and call the relay themselves. */
@Component
@EnableScheduling
@ConditionalOnBooleanProperty(name = "cafe.jobs-enabled", matchIfMissing = true)
class OutboxJob {

    private final OutboxRelay relay;

    OutboxJob(OutboxRelay relay) {
        this.relay = relay;
    }

    @Scheduled(fixedDelay = 500)
    void run() {
        relay.relay();
    }
}
