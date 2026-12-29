package com.example.cafe.examples.exceptions;

public class BadQuantity {

    // #region main
    static int parseQuantity(String text) {
        return Integer.parseInt(text);
    }

    static void takeOrder(String text) {
        System.out.println("Cups: " + parseQuantity(text));
    }

    public static void main(String[] args) {
        takeOrder("2");
        takeOrder("two");
        System.out.println("Done");
    }
    // #endregion main
}
