package com.example.cafe.examples.firstcache;

import java.util.HashMap;
import java.util.Map;

public class PricesByHand {

    private final PriceTable table = new PriceTable();
    private final Map<String, Long> cache = new HashMap<>();

    // #region aside
    long of(String drink) {
        Long cached = cache.get(drink);
        if (cached != null) {
            return cached;
        }
        long price = table.find(drink);
        cache.put(drink, price);
        return price;
    }
    // #endregion aside

    // #region main
    public static void main(String[] args) {
        PricesByHand prices = new PricesByHand();
        System.out.println(prices.of("White coffee"));
        System.out.println(prices.of("White coffee"));
    }
    // #endregion main
}
