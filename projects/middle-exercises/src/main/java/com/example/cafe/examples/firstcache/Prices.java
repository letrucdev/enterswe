package com.example.cafe.examples.firstcache;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;

// #region prices
public class Prices {

    private final PriceTable table = new PriceTable();

    @Cacheable(cacheNames = "prices", key = "#drink")
    public long of(String drink) {
        return table.find(drink);
    }

    @CacheEvict(cacheNames = "prices", key = "#drink")
    public void change(String drink, long price) {
        table.change(drink, price);
    }
}
// #endregion prices
