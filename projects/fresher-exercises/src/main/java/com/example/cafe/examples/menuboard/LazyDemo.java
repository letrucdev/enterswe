package com.example.cafe.examples.menuboard;

import java.util.List;
import java.util.stream.Stream;

public class LazyDemo {

    // #region main
    public static void main(String[] args) {
        Stream<String> chosen = Stream.of("Đen đá", "Trà đào")
                .filter(drink -> {
                    System.out.println("filter " + drink);
                    return drink.startsWith("Trà");
                });
        System.out.println("chưa có gì chạy");
        List<String> result = chosen.toList();
        System.out.println(result);
    }
    // #endregion main
}
