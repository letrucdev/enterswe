package com.example.cafe.examples.exceptions;

public class OutOfStockDemo {

    // #region main
    static void serve(String drink, int stock) {
        if (stock == 0) {
            throw new OutOfStockException(drink);
        }
        System.out.println("Phục vụ " + drink);
    }

    public static void main(String[] args) {
        try {
            serve("latte", 0);
        } catch (OutOfStockException exception) {
            System.out.println(exception.getMessage());
        }
    }
    // #endregion main
}
