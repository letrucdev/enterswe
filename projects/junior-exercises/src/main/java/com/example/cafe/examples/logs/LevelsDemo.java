package com.example.cafe.examples.logs;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;

public class LevelsDemo {

    private static final Logger log = LoggerFactory.getLogger(LevelsDemo.class);

    // #region levels
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(LevelsDemo.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        app.setLogStartupInfo(false);
        try (var context = app.run(args)) {
            log.debug("Reading order {}", 42);
            log.info("Order {} was paid", 42);
            log.warn("The printer answers slowly");
            log.error("Could not print order {}", 42);
        }
    }
    // #endregion levels
}
