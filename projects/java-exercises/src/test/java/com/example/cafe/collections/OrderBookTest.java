package com.example.cafe.collections;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class OrderBookTest {

    private final OrderBook book = new OrderBook();

    @BeforeEach
    void takeOrders() {
        book.add(1, "latte");
        book.add(2, "trà");
        book.add(1, "latte");
    }

    @Test
    void keepsDrinksOfEachTable() {
        assertThat(book.drinksOf(1)).containsExactly("latte", "latte");
        assertThat(book.drinksOf(9)).isEmpty();
    }

    @Test
    void callerCannotChangeTheBook() {
        List<String> drinks = book.drinksOf(1);
        assertThatThrownBy(() -> drinks.add("mocha")).isInstanceOf(UnsupportedOperationException.class);
    }

    @Test
    void summarisesAllTables() {
        assertThat(book.distinctDrinks()).containsExactlyInAnyOrder("latte", "trà");
        assertThat(book.countByDrink()).containsEntry("latte", 2).containsEntry("trà", 1).hasSize(2);
    }
}
