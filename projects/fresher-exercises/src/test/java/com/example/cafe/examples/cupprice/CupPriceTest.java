package com.example.cafe.examples.cupprice;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class CupPriceTest {

    // #region first
    private final CupPrice price = new CupPrice();

    @Test
    void takesTenPercentOffFromFiveCups() {
        long total = price.total(5, 30_000);

        assertThat(total).isEqualTo(135_000);
    }
    // #endregion first

    @Test
    void chargesTheFullPriceBelowFiveCups() {
        assertThat(price.total(4, 30_000)).isEqualTo(120_000);
    }

    // #region parameterized
    @ParameterizedTest
    @ValueSource(ints = {0, -1})
    void rejectsLessThanOneCup(int cups) {
        assertThatExceptionOfType(IllegalArgumentException.class)
                .isThrownBy(() -> price.total(cups, 30_000));
    }
    // #endregion parameterized
}
