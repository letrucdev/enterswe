package com.example.cafe.examples.interfaces;

// #region fixed
public class FixedPriceList implements PriceList {
    @Override
    public long priceOf(String drink) {
        return drink.equals("latte") ? 30_000 : 20_000;
    }
}
// #endregion fixed
