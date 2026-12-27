package com.example.cafe.examples.tangled.kitchen.internal;

import com.example.cafe.examples.tangled.ordering.OrderDesk.Order;

public class Stove {

    public void brew(Order order) {
        System.out.println("Brewing " + order.drink());
    }
}
