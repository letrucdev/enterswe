package com.example.cafe.examples.threeorders;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.examples.threeorders.ThreeOrders.DrinksToMake;
import com.example.cafe.examples.threeorders.ThreeOrders.Order;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class ThreeOrdersTest {

    @Test
    void theKitchenSeesNoMoneyAndTheCounterNoDrinks() {
        assertThat(new DrinksToMake(12, List.of("Latte")).toString()).doesNotContain("total", "paid");
        assertThat(Arrays.stream(Order.class.getRecordComponents()).map(part -> part.getName()))
                .containsExactly("number", "total", "paid");
    }
}
