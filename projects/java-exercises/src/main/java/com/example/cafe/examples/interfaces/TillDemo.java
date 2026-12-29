package com.example.cafe.examples.interfaces;

public class TillDemo {

    // #region main
    public static void main(String[] args) {
        Till counter = new Till(new Cash());
        Till online = new Till(new Card());
        System.out.println(counter.charge(45_000));
        System.out.println(online.charge(45_000));
    }
    // #endregion main
}
