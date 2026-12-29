package com.example.cafe.flow;

public class OrderCalculator {

    // #region calculator
    public static long priceOf(String size) {
        return switch (size) {
            case "S" -> 25_000;
            case "M" -> 30_000;
            case "L" -> 35_000;
            default -> 0;
        };
    }

    public static long total(String[] sizes) {
        long sum = 0;
        for (String size : sizes) {
            sum += priceOf(size);
        }
        return sum;
    }

    public static long total(String[] sizes, int discountPercent) {
        long sum = total(sizes);
        return sum - sum * discountPercent / 100;
    }

    public static long change(long paid, long total) {
        if (paid < total) {
            return -1;
        }
        return paid - total;
    }
    // #endregion calculator
}
