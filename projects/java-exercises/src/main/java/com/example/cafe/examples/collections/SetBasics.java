package com.example.cafe.examples.collections;

import java.util.LinkedHashSet;
import java.util.Set;

public class SetBasics {

    // #region main
    public static void main(String[] args) {
        Set<String> drinks = new LinkedHashSet<>();
        System.out.println(drinks.add("latte"));
        System.out.println(drinks.add("tea"));
        System.out.println(drinks.add("latte"));
        System.out.println(drinks + " " + drinks.contains("tea"));
    }
    // #endregion main
}
