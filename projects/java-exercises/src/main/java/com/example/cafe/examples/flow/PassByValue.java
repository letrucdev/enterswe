package com.example.cafe.examples.flow;

public class PassByValue {

    // #region main
    static void addCup(int cups) {
        cups = cups + 1;
    }
    static void rename(String[] menu) {
        menu[0] = "mocha";
        menu = new String[] {"tea"};
    }
    public static void main(String[] args) {
        int cups = 1;
        addCup(cups);
        String[] menu = {"latte"};
        rename(menu);
        System.out.println(cups + " " + menu[0]);
    }
    // #endregion main
}
