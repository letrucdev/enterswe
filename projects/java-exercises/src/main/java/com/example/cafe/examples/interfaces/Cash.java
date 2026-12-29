package com.example.cafe.examples.interfaces;

// #region cash
public class Cash implements PaymentMethod {
    @Override
    public String pay(long amount) {
        return "Received " + amount + " in cash";
    }
}
// #endregion cash
