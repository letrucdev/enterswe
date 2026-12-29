package com.example.cafe.examples.meters;

import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

class CounterOrder {

    private static final Logger log = LoggerFactory.getLogger(CounterOrder.class);

    private final ObservationRegistry observations;

    CounterOrder(ObservationRegistry observations) {
        this.observations = observations;
    }

    // #region spans
    void order() {
        Observation.createNotStarted("cafe.order", observations).observe(() -> {
            log.info("Order taken");
            brew();
        });
    }

    private void brew() {
        Observation.createNotStarted("cafe.brew", observations).observe(() -> log.info("Brewing done"));
    }
    // #endregion spans
}
