package com.example.cafe.examples.till;

import java.time.LocalDate;

/** The words of our own context. */
public record DrinkSold(Drink drink, int quantity, LocalDate day) {

    public enum Drink {
        ESPRESSO,
        LATTE,
        TEA
    }
}
