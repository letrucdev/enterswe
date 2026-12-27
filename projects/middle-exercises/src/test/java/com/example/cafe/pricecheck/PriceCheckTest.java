package com.example.cafe.pricecheck;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class PriceCheckTest {

    // #region parallel
    @Test
    void neverAsksMoreThanTwentyAtOnce() throws Exception {
        AtomicInteger running = new AtomicInteger();
        AtomicInteger highest = new AtomicInteger();
        List<String> suppliers = IntStream.rangeClosed(1, 500).mapToObj(String::valueOf).toList();
        PriceCheck check = new PriceCheck(name -> {
            highest.accumulateAndGet(running.incrementAndGet(), Math::max);
            pause();
            running.decrementAndGet();
            return 1000 + Long.parseLong(name);
        }, 20);

        assertThat(check.lowest(suppliers)).isEqualTo(1001);

        assertThat(highest).hasValue(20);
    }
    // #endregion parallel

    private static void pause() {
        try {
            Thread.sleep(10);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }
}
