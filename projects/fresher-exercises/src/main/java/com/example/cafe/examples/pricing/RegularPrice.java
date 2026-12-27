package com.example.cafe.examples.pricing;

import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

/** The rule Spring picks when a class asks for a PriceRule without naming one. */
@Primary
@Component
public class RegularPrice implements PriceRule {

    @Override
    public long apply(long price) {
        return price;
    }
}
