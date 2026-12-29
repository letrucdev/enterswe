package com.example.cafe.examples.firstcache;

import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

public class StampedeDemo {

    // #region main
    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(CacheDemo.class, SlowPrices.class)) {
            SlowPrices prices = context.getBean(SlowPrices.class);
            tenTimesTogether(() -> prices.of("Bạc xỉu"));
            System.out.println("Không có sync: " + prices.takeQuestions());
            tenTimesTogether(() -> prices.ofOneByOne("Bạc xỉu"));
            System.out.println("Có sync: " + prices.takeQuestions());
        }
    }

    static void tenTimesTogether(Callable<Long> read) {
        try (var threads = Executors.newFixedThreadPool(10)) {
            for (int i = 0; i < 10; i++) {
                threads.submit(read);
            }
        }
    }
    // #endregion main
}
