package com.example.cafe.interfaces;

public class Checkout {
    private final Discount discount;

    public Checkout(Discount discount) {
        this.discount = discount;
    }

    public long total(long[] prices) {
        long sum = 0;
        for (long price : prices) {
            sum += price;
        }
        return discount.apply(sum);
    }
}
