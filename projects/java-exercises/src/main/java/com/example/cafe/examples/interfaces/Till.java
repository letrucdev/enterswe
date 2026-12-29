package com.example.cafe.examples.interfaces;

// #region till
public class Till {
    private final PaymentMethod method;

    public Till(PaymentMethod method) {
        this.method = method;
    }

    public String charge(long amount) {
        return method.pay(amount);
    }
}
// #endregion till
