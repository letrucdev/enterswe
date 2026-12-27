package com.example.cafe.examples.roast;

import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
class Roaster {

    private static final Logger log = LoggerFactory.getLogger(Roaster.class);

    private final ObservationRegistry observations;

    Roaster(ObservationRegistry observations) {
        this.observations = observations;
    }

    // #region observe
    /**
     * One observation gives a timer and a span. Few possible values: a tag of the timer. Many possible values: only
     * on the span, because every value of a tag creates a new time series.
     */
    void roast(String level, String batchNo) {
        Observation.createNotStarted("cafe.roast", observations)
                .lowCardinalityKeyValue("level", level)
                .highCardinalityKeyValue("batch.no", batchNo)
                .observe(() -> log.info("Roasted batch {}", batchNo));
    }
    // #endregion observe
}
