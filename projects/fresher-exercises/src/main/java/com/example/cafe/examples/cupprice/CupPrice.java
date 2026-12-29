package com.example.cafe.examples.cupprice;

import org.springframework.stereotype.Service;

// #region price
@Service
public class CupPrice {

    public long total(int cups, long unitPrice) {
        if (cups < 1) {
            throw new IllegalArgumentException("Cần ít nhất 1 ly");
        }
        long total = cups * unitPrice;
        return cups >= 5 ? total * 90 / 100 : total; // 10% off from 5 cups
    }
}
// #endregion price
