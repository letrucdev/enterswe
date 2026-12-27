package com.example.cafe.examples.sales;

import java.time.Clock;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class Receipts {

    private final ApplicationEventPublisher events;
    private final Clock clock;

    Receipts(ApplicationEventPublisher events, Clock clock) {
        this.events = events;
        this.clock = clock;
    }

    @Transactional
    public void close(String receipt, long amount) {
        events.publishEvent(new SaleClosed(receipt, amount, clock.instant()));
    }
}
