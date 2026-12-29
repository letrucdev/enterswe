package com.example.cafe.types;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class ReceiptTest {

    @Test
    void totalDoesNotOverflow() {
        assertThat(Receipt.total(30_000, 2)).isEqualTo(60_000);
        assertThat(Receipt.total(2_000_000_000, 2)).isEqualTo(4_000_000_000L);
    }

    @Test
    void sameDrinkIgnoresCaseAndSpaces() {
        assertThat(Receipt.sameDrink("Latte", new String("  latte "))).isTrue();
        assertThat(Receipt.sameDrink("latte", "mocha")).isFalse();
        assertThat(Receipt.sameDrink(null, "latte")).isFalse();
        assertThat(Receipt.sameDrink("latte", null)).isFalse();
    }

    @Test
    void formatsTwoLines() {
        assertThat(Receipt.format(" latte ", 2, 30_000)).isEqualTo("Drink: latte x 2\nTotal: 60000 VND");
    }
}
