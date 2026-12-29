package com.example.cafe.examples.menuboard;

// #region record
public record Cup(String drink, long price) {

    public Cup {
        if (price <= 0) {
            throw new IllegalArgumentException("Giá phải lớn hơn 0");
        }
    }
}
// #endregion record
