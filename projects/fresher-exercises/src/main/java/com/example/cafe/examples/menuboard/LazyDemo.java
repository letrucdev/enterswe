package com.example.cafe.examples.menuboard;

import java.util.List;
import java.util.stream.Stream;

public class LazyDemo {

    // #region main
    public static void main(String[] args) {
        Stream<String> chosen = Stream.of("Iced black coffee", "Peach tea")
                .filter(drink -> {
                    System.out.println("filter " + drink);
                    return drink.endsWith("tea");
                });
        System.out.println("nothing has run yet");
        List<String> result = chosen.toList();
        System.out.println(result);
    }
    // #endregion main
}
