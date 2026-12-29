package com.example.cafe.examples.coffee;

import org.springframework.stereotype.Component;

// #region bean
@Component
public class Barista {

    private final CoffeeMachine machine;

    public Barista(CoffeeMachine machine) {
        this.machine = machine;
    }

    public String serve() {
        return "Here is " + machine.brew();
    }
}
// #endregion bean
