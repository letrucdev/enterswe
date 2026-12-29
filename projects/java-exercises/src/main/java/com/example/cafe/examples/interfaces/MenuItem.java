package com.example.cafe.examples.interfaces;

// #region item
public class MenuItem {
    protected final String name;

    public MenuItem(String name) {
        this.name = name;
    }

    public String describe() {
        return "Món " + name;
    }
}
// #endregion item
