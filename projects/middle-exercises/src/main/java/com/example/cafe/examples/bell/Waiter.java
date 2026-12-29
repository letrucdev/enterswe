package com.example.cafe.examples.bell;

import org.springframework.context.event.EventListener;

// #region waiter
public class Waiter {

    @EventListener
    void on(DrinkReady event) {
        System.out.println("Phục vụ mang " + event.drink() + " ra bàn");
    }
}
// #endregion waiter
