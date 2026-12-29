package com.example.cafe.examples.cupprice;

import org.springframework.stereotype.Service;

// #region free
@Service
public class FreeCup {

    private final CupCounter counter;

    public FreeCup(CupCounter counter) {
        this.counter = counter;
    }

    public boolean nextCupIsFree(String phone) {
        return counter.cupsOf(phone) >= 9;
    }
}
// #endregion free
