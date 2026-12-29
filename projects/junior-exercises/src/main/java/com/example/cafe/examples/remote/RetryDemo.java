package com.example.cafe.examples.remote;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.resilience.annotation.EnableResilientMethods;
import org.springframework.resilience.annotation.Retryable;

public class RetryDemo {

    // #region bean
    public static class Printer {
        private int calls;

        @Retryable(maxRetries = 2, delay = 50)
        public String print() {
            System.out.println("Call " + ++calls);
            if (calls < 3) {
                throw new IllegalStateException("The printer is jammed");
            }
            return "Printed";
        }
    }
    // #endregion bean

    // #region main
    @EnableResilientMethods
    static class Config {
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(Config.class, Printer.class)) {
            System.out.println(context.getBean(Printer.class).print());
        }
    }
    // #endregion main
}
