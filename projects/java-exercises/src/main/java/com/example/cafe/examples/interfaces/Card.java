package com.example.cafe.examples.interfaces;

// #region card
public class Card implements PaymentMethod {
    @Override
    public String pay(long amount) {
        return "Charged " + amount + " to card";
    }
}
// #endregion card
