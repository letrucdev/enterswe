package com.example.cafe.examples.onerule.kitchen;

import com.example.cafe.examples.onerule.cashdesk.CashDesk;

/** Breaks the rule in OneRuleTest on purpose. */
// #region kitchen
class Kitchen {

    private final CashDesk desk = new CashDesk();

    boolean mayStart(String drink) {
        return desk.isPaid(drink);
    }
}
// #endregion kitchen
