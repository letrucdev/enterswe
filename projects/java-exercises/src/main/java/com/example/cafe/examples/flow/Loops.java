package com.example.cafe.examples.flow;

public class Loops {

    // #region main
    public static void main(String[] args) {
        long[] prices = {25_000, 30_000};
        long sum = 0;
        for (long price : prices) {
            sum += price;
        }
        System.out.println("Total " + sum);
        for (int i = 0; i < prices.length; i++) {
            System.out.println("Item " + (i + 1) + ": " + prices[i]);
        }
    }
    // #endregion main
}
