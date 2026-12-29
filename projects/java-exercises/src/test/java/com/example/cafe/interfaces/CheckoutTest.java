package com.example.cafe.interfaces;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class CheckoutTest {

    private final long[] prices = {30_000, 20_000};

    @Test
    void appliesTheGivenDiscount() {
        assertThat(new Checkout(new NoDiscount()).total(prices)).isEqualTo(50_000);
        assertThat(new Checkout(new PercentDiscount(10)).total(prices)).isEqualTo(45_000);
        assertThat(new Checkout(new FixedDiscount(15_000)).total(prices)).isEqualTo(35_000);
    }

    @Test
    void fixedDiscountNeverGoesBelowZero() {
        assertThat(new Checkout(new FixedDiscount(90_000)).total(prices)).isZero();
    }
}
