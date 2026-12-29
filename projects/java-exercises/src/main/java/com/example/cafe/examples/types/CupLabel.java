package com.example.cafe.examples.types;

public class CupLabel {

    // #region label
    static String label(String customer, String drink, long price) {
        String name = customer == null || customer.isBlank() ? "Khách" : customer.strip();
        return """
                %s
                %s: %d đồng""".formatted(name, drink.strip().toUpperCase(), price);
    }
    // #endregion label

    public static void main(String[] args) {
        System.out.println(label(" An ", "latte", 30_000));
    }
}
