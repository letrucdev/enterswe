package com.example.cafe.examples.percentile;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;

class PercentilesTest {

    @Test
    void ninetyFiveOfOneHundredAreNotSlower() {
        long[] millis = LongStream.rangeClosed(1, 100).toArray();

        assertThat(Percentiles.percentile(millis, 50)).isEqualTo(50);
        assertThat(Percentiles.percentile(millis, 95)).isEqualTo(95);
        assertThat(Percentiles.percentile(millis, 100)).isEqualTo(100);
    }
}
