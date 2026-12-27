package com.example.cafe.examples.pricing;

import org.springframework.stereotype.Component;

@Component("happyHour")
public class HappyHourPrice implements PriceRule {

    private static final int DISCOUNT_PERCENT = 20;

    @Override
    public long apply(long price) {
        return price * (100 - DISCOUNT_PERCENT) / 100;
    }
}
