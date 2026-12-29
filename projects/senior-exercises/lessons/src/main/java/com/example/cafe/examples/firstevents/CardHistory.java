package com.example.cafe.examples.firstevents;

import java.util.List;

/** Event sourcing in memory: the history is stored, the balance is calculated. */
public class CardHistory {

    // #region events
    sealed interface Event {
    }

    record Loaded(long amount) implements Event {
    }

    record Spent(long amount) implements Event {
    }
    // #endregion events

    // #region balance
    static long balance(List<Event> events) {
        long balance = 0;
        for (Event event : events) {
            balance = switch (event) {
                case Loaded loaded -> balance + loaded.amount();
                case Spent spent -> balance - spent.amount();
            };
        }
        return balance;
    }

    public static void main(String[] args) {
        System.out.println(balance(List.of(new Loaded(200_000), new Spent(45_000), new Spent(50_000))));
    }
    // #endregion balance
}
