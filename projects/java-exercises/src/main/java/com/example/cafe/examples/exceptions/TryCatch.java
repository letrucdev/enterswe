package com.example.cafe.examples.exceptions;

public class TryCatch {

    // #region main
    static void takeOrder(String text) {
        try {
            int cups = Integer.parseInt(text);
            System.out.println("Cups: " + cups);
        } catch (NumberFormatException exception) {
            System.out.println("Not a number: " + text);
        } finally {
            System.out.println("Order closed");
        }
    }

    public static void main(String[] args) {
        takeOrder("2");
        takeOrder("two");
    }
    // #endregion main
}
