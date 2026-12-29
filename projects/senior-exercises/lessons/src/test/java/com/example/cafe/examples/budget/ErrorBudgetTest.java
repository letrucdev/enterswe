package com.example.cafe.examples.budget;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.time.Duration;
import org.junit.jupiter.api.Test;

class ErrorBudgetTest {

    private static final Duration PERIOD = Duration.ofDays(28);

    @Test
    void eachNineCutsTheBudgetToATenth() {
        assertThat(ErrorBudget.of(0.99, PERIOD)).isEqualTo(Duration.ofHours(6).plusMinutes(43));
        assertThat(ErrorBudget.of(0.999, PERIOD)).isEqualTo(Duration.ofMinutes(40));
        assertThat(ErrorBudget.of(0.9999, PERIOD)).isEqualTo(Duration.ofMinutes(4));
    }

    @Test
    void theAllowedErrorRatioBurnsWithSpeedOne() {
        assertThat(ErrorBudget.burnRate(0.999, 10_000, 10)).isEqualTo(1, within(0.001));
        assertThat(ErrorBudget.burnRate(0.999, 10_000, 200)).isEqualTo(20, within(0.001));
    }
}
