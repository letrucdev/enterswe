package com.example.cafe.examples.pricing;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;

@Service
public class Checkout {

    private final PriceRule regular;
    private final PriceRule happyHour;

    public Checkout(PriceRule regular, @Qualifier("happyHour") PriceRule happyHour) {
        this.regular = regular;
        this.happyHour = happyHour;
    }

    public long total(long price, boolean isHappyHour) {
        return (isHappyHour ? happyHour : regular).apply(price);
    }
}
