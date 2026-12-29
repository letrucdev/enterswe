package com.example.cafe.examples.boot;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.context.ConfigurableApplicationContext;

public class GreetingDemo {

    // #region main
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(GreetingDemo.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        try (ConfigurableApplicationContext context = app.run(args)) {
            System.out.println(context.getEnvironment().getProperty("shop.greeting", "Xin chào"));
        }
    }
    // #endregion main
}
