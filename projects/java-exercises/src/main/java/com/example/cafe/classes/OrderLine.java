package com.example.cafe.classes;

import java.util.Objects;

// #region order-line
public class OrderLine {

    private final String drink;
    private final int quantity;
    private final long unitPrice;

    public OrderLine(String drink, int quantity, long unitPrice) {
        if (quantity < 1) {
            throw new IllegalArgumentException("Quantity must be at least 1: " + quantity);
        }
        this.drink = drink;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
    }

    public long subtotal() {
        return unitPrice * quantity;
    }

    public OrderLine withQuantity(int newQuantity) {
        return new OrderLine(drink, newQuantity, unitPrice);
    }

    public static long total(OrderLine[] lines) {
        long sum = 0;
        for (OrderLine line : lines) {
            sum += line.subtotal();
        }
        return sum;
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof OrderLine line
                && quantity == line.quantity
                && unitPrice == line.unitPrice
                && Objects.equals(drink, line.drink);
    }

    @Override
    public int hashCode() {
        return Objects.hash(drink, quantity, unitPrice);
    }

    @Override
    public String toString() {
        return quantity + " x " + drink;
    }
}
// #endregion order-line
