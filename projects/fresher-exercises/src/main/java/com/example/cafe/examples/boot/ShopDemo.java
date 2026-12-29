package com.example.cafe.examples.boot;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.ConfigurableApplicationContext;

// #region main
@EnableConfigurationProperties(ShopProperties.class)
public class ShopDemo {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(ShopDemo.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        try (ConfigurableApplicationContext context = app.run(args)) {
            System.out.println(context.getBean(ShopProperties.class));
        }
    }
}
// #endregion main
