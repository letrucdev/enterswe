package com.example.cafe.examples.interfaces;

// #region slip
public abstract class Slip {
    public String print() {
        return "== " + title() + " ==";
    }

    protected abstract String title();
}
// #endregion slip
