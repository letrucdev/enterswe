package com.example.cafe.interfaces;

public class PercentDiscount implements Discount {
    private final int percent;

    public PercentDiscount(int percent) {
        this.percent = percent;
    }

    @Override
    public long apply(long total) {
        return total - total * percent / 100;
    }
}
