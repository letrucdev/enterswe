package com.example.cafe.examples.collections;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class Iterating {

    // #region main
    public static void main(String[] args) {
        List<String> queue = new ArrayList<>(List.of("latte", "trà", "mocha"));
        queue.removeIf(drink -> drink.equals("trà"));
        for (String drink : queue) {
            System.out.println("Pha " + drink);
        }
        Map<String, Integer> stock = Map.of("latte", 5);
        for (Map.Entry<String, Integer> entry : stock.entrySet()) {
            System.out.println(entry.getKey() + " còn " + entry.getValue());
        }
    }
    // #endregion main
}
