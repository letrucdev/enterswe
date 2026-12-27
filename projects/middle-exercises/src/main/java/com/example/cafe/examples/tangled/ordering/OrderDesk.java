package com.example.cafe.examples.tangled.ordering;

import com.example.cafe.examples.tangled.kitchen.internal.Stove;

/** Reaches into the kitchen, although the kitchen already depends on ordering. */
public class OrderDesk {

    private final Stove stove;

    public OrderDesk(Stove stove) {
        this.stove = stove;
    }

    public void place(String drink) {
        stove.brew(new Order(drink));
    }

    public record Order(String drink) {
    }
}
