package com.example.cafe.examples.menuboard;

// #region record
public record Cup(String drink, long price) {

    public Cup {
        if (price <= 0) {
            throw new IllegalArgumentException("Price must be greater than 0");
        }
    }
}
// #endregion record
