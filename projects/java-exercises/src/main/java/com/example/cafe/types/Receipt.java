package com.example.cafe.types;

public class Receipt {

    // #region receipt
    public static long total(long price, int quantity) {
        return price * quantity;
    }

    public static boolean sameDrink(String first, String second) {
        if (first == null || second == null) {
            return false;
        }
        return first.strip().equalsIgnoreCase(second.strip());
    }

    public static String format(String drink, int quantity, long price) {
        return """
                Drink: %s x %d
                Total: %d VND""".formatted(drink.strip(), quantity, total(price, quantity));
    }
    // #endregion receipt
}
