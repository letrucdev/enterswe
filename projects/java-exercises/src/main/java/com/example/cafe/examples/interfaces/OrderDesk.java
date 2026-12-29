package com.example.cafe.examples.interfaces;

// #region desk
public class OrderDesk {
    private final PriceList prices;
    private final PaymentMethod payment;

    public OrderDesk(PriceList prices, PaymentMethod payment) {
        this.prices = prices;
        this.payment = payment;
    }

    public String order(String drink, int quantity) {
        long total = prices.priceOf(drink) * quantity;
        return payment.pay(total);
    }
}
// #endregion desk
