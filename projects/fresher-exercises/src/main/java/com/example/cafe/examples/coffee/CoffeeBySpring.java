package com.example.cafe.examples.coffee;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;

public class CoffeeBySpring {

    // #region main
    public static void main(String[] args) {
        var context = new AnnotationConfigApplicationContext(CoffeeMachine.class, Barista.class);
        Barista barista = context.getBean(Barista.class);

        System.out.println(barista.serve());
        System.out.println(barista == context.getBean(Barista.class));
        context.close();
    }
    // #endregion main
}
