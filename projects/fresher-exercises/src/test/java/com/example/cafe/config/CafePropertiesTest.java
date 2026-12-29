package com.example.cafe.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalTime;
import org.junit.jupiter.api.Test;

class CafePropertiesTest {

    private final CafeProperties cafe = new CafeProperties("Cafe", LocalTime.of(7, 0), LocalTime.of(22, 0));

    @Test
    void closingTimeIsExclusive() {
        assertThat(cafe.isOpenAt(LocalTime.of(7, 0))).isTrue();
        assertThat(cafe.isOpenAt(LocalTime.of(22, 0))).isFalse();
    }
}
