package com.example.cafe.examples.logs;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;

public class CounterDemo {

    // #region counter
    public static void main(String[] args) {
        SimpleMeterRegistry meters = new SimpleMeterRegistry();
        Counter cups = Counter.builder("cafe.cups.sold").register(meters);

        cups.increment();
        cups.increment();

        System.out.println(cups.count());
    }
    // #endregion counter
}
