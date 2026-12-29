package com.example.cafe.examples.types;

public class References {

    // #region main
    public static void main(String[] args) {
        int first = 1;
        int second = first;
        second = 2;
        System.out.println(first);

        int[] stock = {1};
        int[] sameStock = stock;
        sameStock[0] = 2;
        System.out.println(stock[0]);
    }
    // #endregion main
}
