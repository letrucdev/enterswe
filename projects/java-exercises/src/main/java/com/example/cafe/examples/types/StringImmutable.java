package com.example.cafe.examples.types;

public class StringImmutable {

    // #region main
    public static void main(String[] args) {
        String drink = " latte ";
        drink.toUpperCase();
        System.out.println("[" + drink + "]");

        String label = drink.strip().toUpperCase();
        System.out.println("[" + label + "]");
    }
    // #endregion main
}
