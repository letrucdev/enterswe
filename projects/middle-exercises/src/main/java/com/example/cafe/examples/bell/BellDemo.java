package com.example.cafe.examples.bell;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;

public class BellDemo {

    // #region main
    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(Waiter.class)) {
            context.publishEvent(new DrinkReady("bạc xỉu"));
            System.out.println("Pha chế làm ly tiếp theo");
        }
    }
    // #endregion main
}
