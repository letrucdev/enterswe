package com.example.cafe.examples.firstcache;

import java.util.HashMap;
import java.util.Map;

// #region table
/** Plays the database. It says when somebody asks. */
public class PriceTable {

    private final Map<String, Long> rows = new HashMap<>(Map.of("White coffee", 35_000L));

    long find(String drink) {
        System.out.println("Asking the database");
        return rows.get(drink);
    }

    void change(String drink, long price) {
        rows.put(drink, price);
    }
}
// #endregion table
