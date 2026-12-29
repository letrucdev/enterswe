package com.example.cafe.examples.types;

public class MoneyOverflow {

    // #region main
    public static void main(String[] args) {
        int revenue = 2_000_000_000;
        int wrong = revenue + 500_000_000;
        long right = 2_000_000_000L + 500_000_000;
        System.out.println(wrong);
        System.out.println(right);
        System.out.println(0.1 + 0.2);
    }
    // #endregion main
}
