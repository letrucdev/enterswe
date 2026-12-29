package com.example.cafe.examples.flow;

public class SizePrice {

    // #region main
    static long priceOf(String size) {
        return switch (size) {
            case "S" -> 25_000;
            case "M", "MEDIUM" -> 30_000;
            case "L" -> 35_000;
            default -> 0;
        };
    }

    public static void main(String[] args) {
        System.out.println(priceOf("M") + " " + priceOf("XL"));
    }
    // #endregion main
}
