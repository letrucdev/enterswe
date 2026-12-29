package com.example.cafe.examples.boot;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Bean;

public class MusicDemo {

    // #region main
    @Bean
    @ConditionalOnProperty(name = "shop.music", havingValue = "true")
    String music() {
        return "soft music";
    }

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(MusicDemo.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        try (ConfigurableApplicationContext context = app.run(args)) {
            System.out.println(context.containsBean("music"));
        }
    }
    // #endregion main
}
