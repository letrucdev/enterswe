package com.example.cafe.examples.exceptions;

public class ThrowDemo {

    // #region main
    static long total(long price, int quantity) {
        if (quantity < 1) {
            throw new IllegalArgumentException("Cups must be at least 1: " + quantity);
        }
        return price * quantity;
    }

    public static void main(String[] args) {
        try {
            total(30_000, 0);
        } catch (IllegalArgumentException exception) {
            System.out.println(exception.getMessage());
        }
    }
    // #endregion main
}
