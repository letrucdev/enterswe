package com.example.cafe.examples.firstevents;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/** CQRS in memory: one form of the data for writing, another for reading. */
public class BestSellers {

    // #region models
    private final List<String> sales = new ArrayList<>();
    private final Map<String, Integer> soldByDrink = new TreeMap<>();

    void sell(String drink) {
        if (drink.isBlank()) {
            throw new IllegalArgumentException("Drink name is required");
        }
        sales.add(drink);
        soldByDrink.merge(drink, 1, Integer::sum);
    }

    int sold(String drink) {
        return soldByDrink.getOrDefault(drink, 0);
    }
    // #endregion models

    // #region main
    public static void main(String[] args) {
        BestSellers cafe = new BestSellers();
        cafe.sell("Latte");
        cafe.sell("Peach tea");
        cafe.sell("Latte");

        System.out.println(cafe.sold("Latte"));
    }
    // #endregion main
}
