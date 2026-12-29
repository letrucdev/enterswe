package com.example.cafe.examples.exceptions;

public class TryCatch {

    // #region main
    static void takeOrder(String text) {
        try {
            int cups = Integer.parseInt(text);
            System.out.println("Số ly: " + cups);
        } catch (NumberFormatException exception) {
            System.out.println("Không phải số: " + text);
        } finally {
            System.out.println("Đóng đơn");
        }
    }

    public static void main(String[] args) {
        takeOrder("2");
        takeOrder("hai");
    }
    // #endregion main
}
