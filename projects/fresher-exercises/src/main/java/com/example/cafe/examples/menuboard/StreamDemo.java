package com.example.cafe.examples.menuboard;

import java.util.List;

public class StreamDemo {

    // #region main
    public static void main(String[] args) {
        List<Cup> menu = List.of(
                new Cup("Iced black coffee", 25_000), new Cup("Peach tea", 45_000), new Cup("White coffee", 30_000));
        List<String> cheap = menu.stream()
                .filter(cup -> cup.price() <= 30_000)
                .map(Cup::drink)
                .toList();
        System.out.println(cheap);
        System.out.println(menu.size());
    }
    // #endregion main
}
