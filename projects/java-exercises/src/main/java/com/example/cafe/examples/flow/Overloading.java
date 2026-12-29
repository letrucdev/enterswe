package com.example.cafe.examples.flow;

public class Overloading {

    // #region main
    static long total(long price) {
        return total(price, 1);
    }

    static long total(long price, int quantity) {
        return price * quantity;
    }

    public static void main(String[] args) {
        System.out.println(total(30_000));
        System.out.println(total(30_000, 3));
    }
    // #endregion main
}
