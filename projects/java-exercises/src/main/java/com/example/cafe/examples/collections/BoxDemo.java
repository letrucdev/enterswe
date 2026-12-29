package com.example.cafe.examples.collections;

public class BoxDemo {

    // #region main
    public static void main(String[] args) {
        Box<String> name = new Box<>("latte");
        Box<Integer> cups = new Box<>(3);
        System.out.println(name.item().toUpperCase());
        System.out.println(cups.item() + 1);
    }
    // #endregion main
}
