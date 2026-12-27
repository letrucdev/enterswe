package com.example.cafe.menu;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Component;

/** Keeps the menu in memory. The JPA lesson replaces this idea with a database. */
@Component
public class DrinkCatalog {

    private final Map<Long, Drink> drinks = new ConcurrentHashMap<>();
    private final AtomicLong nextId = new AtomicLong(1);

    public Drink add(DrinkRequest request) {
        Drink drink = new Drink(nextId.getAndIncrement(), request.name(), request.price());
        drinks.put(drink.id(), drink);
        return drink;
    }

    public Optional<Drink> find(long id) {
        return Optional.ofNullable(drinks.get(id));
    }

    public List<Drink> findCheaperThan(long maxPrice) {
        return drinks.values().stream()
                .filter(drink -> drink.price() <= maxPrice)
                .sorted(Comparator.comparingLong(Drink::id))
                .toList();
    }

    public boolean remove(long id) {
        return drinks.remove(id) != null;
    }
}
