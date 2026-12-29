package com.example.cafe.examples.classes;

public class DrinkDemo {

    // #region main
    public static void main(String[] args) {
        Drink latte = new Drink("latte", 30_000);
        Drink tea = new Drink("trà", 20_000);
        latte.raisePrice(5_000);
        System.out.println(latte.label());
        System.out.println(tea.label());
    }
    // #endregion main
}
