package com.example.cafe.examples.interfaces;

// #region cash
public class Cash implements PaymentMethod {
    @Override
    public String pay(long amount) {
        return "Thu " + amount + " tiền mặt";
    }
}
// #endregion cash
