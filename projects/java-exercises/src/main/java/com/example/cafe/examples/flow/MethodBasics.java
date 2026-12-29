package com.example.cafe.examples.flow;

public class MethodBasics {

    // #region main
    static long withTopping(long price) {
        return price + 5_000;
    }

    static void printPrice(String drink, long price) {
        System.out.println(drink + ": " + price);
    }

    public static void main(String[] args) {
        long total = withTopping(30_000);
        printPrice("latte", total);
    }
    // #endregion main
}
