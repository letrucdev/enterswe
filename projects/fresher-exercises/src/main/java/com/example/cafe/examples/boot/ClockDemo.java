package com.example.cafe.examples.boot;

import java.time.Clock;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.context.ConfigurableApplicationContext;

public class ClockDemo {

    // #region main
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(ClockConfiguration.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        try (ConfigurableApplicationContext context = app.run(args)) {
            System.out.println(context.getBean(Clock.class).getZone());
        }
    }
    // #endregion main
}
