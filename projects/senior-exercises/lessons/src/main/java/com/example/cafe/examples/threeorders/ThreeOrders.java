package com.example.cafe.examples.threeorders;

import java.time.LocalDate;
import java.util.List;

/** One word of the cafe, three meanings. */
public class ThreeOrders {

    // #region orders
    /** For the counter. */
    record Order(long number, long total, boolean paid) {
    }

    /** For the kitchen. */
    record DrinksToMake(long number, List<String> drinks) {
    }

    /** For the bookkeeper. */
    record RevenueLine(LocalDate day, long amount) {
    }
    // #endregion orders

    // #region main
    public static void main(String[] args) {
        System.out.println(new Order(12, 80_000, true));
        System.out.println(new DrinksToMake(12, List.of("Latte", "Peach tea")));
        System.out.println(new RevenueLine(LocalDate.of(2027, 1, 5), 80_000));
    }
    // #endregion main
}
