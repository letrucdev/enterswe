package com.example.cafe.examples.interfaces;

public class InheritanceDemo {

    // #region main
    public static void main(String[] args) {
        MenuItem hot = new MenuItem("latte");
        MenuItem iced = new IcedItem("tea");
        System.out.println(hot.describe());
        System.out.println(iced.describe());
    }
    // #endregion main
}
