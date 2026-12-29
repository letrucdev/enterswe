package com.example.cafe.examples.logs;

import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;

public class HealthDemo {

    // #region health
    static HealthIndicator fridge(int degrees) {
        return () -> (degrees <= 5 ? Health.up() : Health.down())
                .withDetail("degrees", degrees)
                .build();
    }

    public static void main(String[] args) {
        System.out.println(fridge(3).health());
        System.out.println(fridge(12).health());
    }
    // #endregion health
}
