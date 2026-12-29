package com.example.cafe.examples.classes;

public class Drink {

    // #region drink
    private final String name;
    private long price;

    public Drink(String name, long price) {
        this.name = name;
        this.price = price;
        System.out.println("Creating " + name);
    }

    public void raisePrice(long amount) {
        price = price + amount;
    }

    public String label() {
        return name + " " + price;
    }
    // #endregion drink
}
