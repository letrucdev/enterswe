package com.example.cafe.examples.flow;

public class StockStatus {

    // #region main
    static String status(int cups) {
        if (cups == 0) {
            return "sold out";
        } else if (cups < 5) {
            return "almost sold out";
        }
        return "available";
    }

    public static void main(String[] args) {
        System.out.println(status(0) + ", " + status(3) + ", " + status(20));
    }
    // #endregion main
}
