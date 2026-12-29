package com.example.cafe.examples.menuboard;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

public class TotalsDemo {

    public static void main(String[] args) {
        List<Cup> sold = List.of(
                new Cup("Iced black coffee", 25_000),
                new Cup("Peach tea", 45_000),
                new Cup("Iced black coffee", 25_000));
        // #region totals
        long total = sold.stream().mapToLong(Cup::price).sum();
        Map<String, Long> byDrink = sold.stream()
                .collect(Collectors.groupingBy(Cup::drink, TreeMap::new, Collectors.summingLong(Cup::price)));
        String best = byDrink.entrySet().stream()
                .max(Comparator.comparingLong(Map.Entry::getValue))
                .map(Map.Entry::getKey)
                .orElse("nothing sold yet");
        System.out.println(total);
        System.out.println(byDrink);
        System.out.println(best);
        // #endregion totals
    }
}
