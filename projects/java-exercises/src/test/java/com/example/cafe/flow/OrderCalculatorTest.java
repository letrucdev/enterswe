package com.example.cafe.flow;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class OrderCalculatorTest {

    private final String[] order = {"S", "M", "L"};

    @Test
    void pricesBySize() {
        assertThat(OrderCalculator.priceOf("S")).isEqualTo(25_000);
        assertThat(OrderCalculator.priceOf("M")).isEqualTo(30_000);
        assertThat(OrderCalculator.priceOf("L")).isEqualTo(35_000);
        assertThat(OrderCalculator.priceOf("XL")).isZero();
    }

    @Test
    void totalsAnOrder() {
        assertThat(OrderCalculator.total(order)).isEqualTo(90_000);
        assertThat(OrderCalculator.total(order, 10)).isEqualTo(81_000);
        assertThat(OrderCalculator.total(new String[0])).isZero();
    }

    @Test
    void givesChange() {
        assertThat(OrderCalculator.change(100_000, 90_000)).isEqualTo(10_000);
        assertThat(OrderCalculator.change(90_000, 90_000)).isZero();
        assertThat(OrderCalculator.change(50_000, 90_000)).isEqualTo(-1);
    }
}
