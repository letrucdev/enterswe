package com.example.cafe.basics;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public final class SalesReport {

    private final List<SaleItem> items;

    public SalesReport(List<SaleItem> items) {
        this.items = List.copyOf(items);
    }

    public long revenue() {
        return items.stream().mapToLong(SaleItem::total).sum();
    }

    public Map<String, Long> revenueByDrink() {
        return items.stream()
                .collect(Collectors.groupingBy(SaleItem::drink, Collectors.summingLong(SaleItem::total)));
    }

    public Optional<String> bestSeller() {
        return revenueByDrink().entrySet().stream()
                .max(Comparator.comparingLong(Map.Entry::getValue))
                .map(Map.Entry::getKey);
    }
}
