package com.example.cafe.examples.menuboard;

import java.util.List;
import java.util.Optional;

public class OptionalDemo {

    private static final List<Cup> MENU = List.of(new Cup("Iced black coffee", 25_000));

    // #region main
    static Optional<Cup> find(String drink) {
        return MENU.stream().filter(cup -> cup.drink().equals(drink)).findFirst();
    }

    public static void main(String[] args) {
        System.out.println(find("Iced black coffee").map(Cup::price));
        System.out.println(find("Yogurt").map(Cup::price));
        System.out.println(find("Yogurt").map(Cup::price).orElse(0L));
        System.out.println(find("Iced black coffee").orElseThrow().drink());
    }
    // #endregion main
}
