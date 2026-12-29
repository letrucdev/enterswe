package com.example.cafe.examples.boot;

import com.example.cafe.config.CafeProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.ConfigurableApplicationContext;

/** Prints the values bound under "cafe", to check the exercise of the Spring Boot lesson. */
@EnableConfigurationProperties(CafeProperties.class)
public class CafeHoursDemo {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(CafeHoursDemo.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        try (ConfigurableApplicationContext context = app.run(args)) {
            System.out.println(context.getBean(CafeProperties.class));
        }
    }
}
