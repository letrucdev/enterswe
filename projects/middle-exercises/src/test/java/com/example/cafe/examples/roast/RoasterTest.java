package com.example.cafe.examples.roast;

import static org.assertj.core.api.Assertions.assertThat;

import io.micrometer.core.instrument.observation.DefaultMeterObservationHandler;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import io.micrometer.observation.ObservationRegistry;
import org.junit.jupiter.api.Test;

class RoasterTest {

    // #region tags
    @Test
    void theBatchNumberDoesNotBecomeATag() {
        SimpleMeterRegistry metrics = new SimpleMeterRegistry();
        ObservationRegistry observations = ObservationRegistry.create();
        observations.observationConfig().observationHandler(new DefaultMeterObservationHandler(metrics));
        Roaster roaster = new Roaster(observations);

        roaster.roast("dark", "B-1");
        roaster.roast("dark", "B-2");

        assertThat(metrics.get("cafe.roast").tag("level", "dark").timers()).singleElement()
                .satisfies(timer -> assertThat(timer.count()).isEqualTo(2));
    }
    // #endregion tags
}
