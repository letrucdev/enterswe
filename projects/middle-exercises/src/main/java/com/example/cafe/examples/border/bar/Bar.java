package com.example.cafe.examples.border.bar;

import com.example.cafe.examples.border.counter.internal.CashDrawer;

// #region bar
/** Wrong on purpose: the bar opens the drawer behind the back of the counter. */
public class Bar {

    private final CashDrawer drawer = new CashDrawer();

    public void takeChange() {
        drawer.open();
    }
}
// #endregion bar
