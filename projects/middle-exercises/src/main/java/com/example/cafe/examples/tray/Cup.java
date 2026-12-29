package com.example.cafe.examples.tray;

// #region cup
public record Cup(String drink, int size) {

    public Cup {
        if (size <= 0) {
            throw new IllegalArgumentException("Size must be positive");
        }
    }
}
// #endregion cup
