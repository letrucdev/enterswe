package com.example.cafe.examples.classes;

public class CupDemo {

    // #region main
    public static void main(String[] args) {
        Cup first = new Cup();
        first.drink = "latte";
        first.sugar = 2;
        Cup second = new Cup();
        System.out.println(first.drink + " " + first.sugar);
        System.out.println(second.drink + " " + second.sugar);
    }
    // #endregion main
}
