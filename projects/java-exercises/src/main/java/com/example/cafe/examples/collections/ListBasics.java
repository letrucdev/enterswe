package com.example.cafe.examples.collections;

import java.util.ArrayList;
import java.util.List;

public class ListBasics {

    // #region main
    public static void main(String[] args) {
        List<String> orders = new ArrayList<>();
        orders.add("latte");
        orders.add("tea");
        orders.add("latte");
        System.out.println(orders);
        System.out.println(orders.get(1) + ", " + orders.size());
    }
    // #endregion main
}
