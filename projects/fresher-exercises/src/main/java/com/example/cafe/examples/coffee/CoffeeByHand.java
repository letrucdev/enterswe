package com.example.cafe.examples.coffee;

public class CoffeeByHand {

    // #region main
    public static void main(String[] args) {
        CoffeeMachine machine = new CoffeeMachine();
        Barista barista = new Barista(machine);

        System.out.println(barista.serve());
    }
    // #endregion main
}
