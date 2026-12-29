package com.example.cafe.basics;

public record SaleItem(String drink, int quantity, long unitPrice) {

    public SaleItem {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than 0");
        }
    }

    public long total() {
        return quantity * unitPrice;
    }
}
