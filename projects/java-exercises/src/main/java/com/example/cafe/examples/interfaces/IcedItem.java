package com.example.cafe.examples.interfaces;

// #region iced
public class IcedItem extends MenuItem {
    public IcedItem(String name) {
        super(name);
    }

    @Override
    public String describe() {
        return super.describe() + " (iced)";
    }
}
// #endregion iced
