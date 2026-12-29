package com.example.cafe.examples.types;

public class StringEquals {

    // #region main
    public static void main(String[] args) {
        String menu = "latte";
        String typed = new String("latte");
        System.out.println(menu == typed);
        System.out.println(menu.equals(typed));
        System.out.println(menu.equalsIgnoreCase("LATTE"));
    }
    // #endregion main
}
