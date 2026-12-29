package com.example.cafe.classes;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class OrderLineTest {

    private final OrderLine latte = new OrderLine("latte", 2, 30_000);

    @Test
    void computesTotals() {
        assertThat(latte.subtotal()).isEqualTo(60_000);
        assertThat(OrderLine.total(new OrderLine[] {latte, new OrderLine("tea", 1, 20_000)})).isEqualTo(80_000);
    }

    @Test
    void rejectsQuantityBelowOne() {
        assertThatThrownBy(() -> new OrderLine("latte", 0, 30_000)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void changingQuantityMakesANewObject() {
        assertThat(latte.withQuantity(3).subtotal()).isEqualTo(90_000);
        assertThat(latte.subtotal()).isEqualTo(60_000);
    }

    @Test
    void comparesByValue() {
        OrderLine same = new OrderLine("latte", 2, 30_000);
        assertThat(latte).isEqualTo(same).hasSameHashCodeAs(same);
        assertThat(latte).isNotEqualTo(latte.withQuantity(1)).hasToString("2 x latte");
    }
}
