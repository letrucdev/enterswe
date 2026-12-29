package com.example.cafe.examples.coffee;

import org.springframework.stereotype.Component;

// #region bean
@Component
public class CoffeeMachine {

    public String brew() {
        return "a cup of coffee";
    }
}
// #endregion bean
