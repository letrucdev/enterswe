package com.example.cafe.collections;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class OrderBook {

    // #region order-book
    private final Map<Integer, List<String>> drinksByTable = new LinkedHashMap<>();

    public void add(int table, String drink) {
        drinksByTable.computeIfAbsent(table, key -> new ArrayList<>()).add(drink);
    }

    public List<String> drinksOf(int table) {
        return List.copyOf(drinksByTable.getOrDefault(table, List.of()));
    }

    public Set<String> distinctDrinks() {
        Set<String> drinks = new LinkedHashSet<>();
        for (List<String> ordered : drinksByTable.values()) {
            drinks.addAll(ordered);
        }
        return drinks;
    }

    public Map<String, Integer> countByDrink() {
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (List<String> ordered : drinksByTable.values()) {
            for (String drink : ordered) {
                counts.put(drink, counts.getOrDefault(drink, 0) + 1);
            }
        }
        return counts;
    }
    // #endregion order-book
}
