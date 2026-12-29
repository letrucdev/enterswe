package com.example.cafe.examples.interfaces;

public class CashDemo {

    // #region main
    public static void main(String[] args) {
        PaymentMethod method = new Cash();
        System.out.println(method.pay(30_000));
    }
    // #endregion main
}
