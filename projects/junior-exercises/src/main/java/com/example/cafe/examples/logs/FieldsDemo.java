package com.example.cafe.examples.logs;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;

public class FieldsDemo {

    private static final Logger log = LoggerFactory.getLogger(FieldsDemo.class);

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(FieldsDemo.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        app.setLogStartupInfo(false);
        try (var context = app.run(args)) {
            // #region mdc
            try (var ignored = MDC.putCloseable("requestId", "a1b2")) {
                log.atInfo().addKeyValue("orderId", 42).log("Order received");
                log.info("Ticket printed");
            }
            log.info("Free again");
            // #endregion mdc
        }
    }
}
