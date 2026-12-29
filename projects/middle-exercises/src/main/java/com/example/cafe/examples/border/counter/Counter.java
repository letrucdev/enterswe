package com.example.cafe.examples.border.counter;

import com.example.cafe.examples.border.counter.internal.CashDrawer;

// #region counter
public class Counter {

    private final CashDrawer drawer = new CashDrawer();

    public String sell(String drink) {
        drawer.open();
        return "Đã bán " + drink;
    }
}
// #endregion counter
