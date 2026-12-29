package com.example.cafe.interfaces;

public class NoDiscount implements Discount {
    @Override
    public long apply(long total) {
        return total;
    }
}
