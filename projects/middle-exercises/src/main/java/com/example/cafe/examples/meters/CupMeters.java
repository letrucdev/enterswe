package com.example.cafe.examples.meters;

import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.util.ArrayList;
import java.util.List;

class CupMeters {

    // #region meters
    public static void main(String[] args) {
        SimpleMeterRegistry metrics = new SimpleMeterRegistry();
        List<String> waiting = new ArrayList<>();
        Gauge.builder("cafe.waiting", waiting::size).register(metrics);

        metrics.counter("cafe.cups", "size", "small").increment();
        metrics.counter("cafe.cups", "size", "small").increment();
        metrics.counter("cafe.cups", "size", "large").increment();
        waiting.add("White coffee");

        System.out.println(metrics.getMetersAsString());
    }
    // #endregion meters
}
