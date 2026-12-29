package com.example.cafe.examples.collections;

import java.util.LinkedHashMap;
import java.util.Map;

public class MapBasics {

    // #region main
    public static void main(String[] args) {
        Map<String, Integer> stock = new LinkedHashMap<>();
        stock.put("latte", 5);
        stock.put("trà", 8);
        stock.put("latte", 4);
        System.out.println(stock);
        System.out.println(stock.get("mocha"));
        System.out.println(stock.getOrDefault("mocha", 0));
    }
    // #endregion main
}
