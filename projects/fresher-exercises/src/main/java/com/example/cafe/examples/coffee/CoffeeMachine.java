package com.example.cafe.examples.coffee;

import org.springframework.stereotype.Component;

// #region bean
@Component
public class CoffeeMachine {

    public String brew() {
        return "một ly cà phê";
    }
}
// #endregion bean
