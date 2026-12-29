package com.example.cafe.examples.interfaces;

public class PolymorphismDemo {

    // #region main
    static void checkout(PaymentMethod method) {
        System.out.println(method.pay(30_000));
    }

    public static void main(String[] args) {
        checkout(new Cash());
        checkout(new Card());
    }
    // #endregion main
}
