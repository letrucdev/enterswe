package com.example.cafe.interfaces;

public class FixedDiscount implements Discount {
    private final long amount;

    public FixedDiscount(long amount) {
        this.amount = amount;
    }

    @Override
    public long apply(long total) {
        return Math.max(total - amount, 0);
    }
}
