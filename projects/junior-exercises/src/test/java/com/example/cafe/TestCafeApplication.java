package com.example.cafe;

import org.springframework.boot.SpringApplication;

/** Runs the application with a throwaway database: mvn spring-boot:test-run */
public class TestCafeApplication {

    public static void main(String[] args) {
        SpringApplication.from(CafeApplication::main)
                .with(TestcontainersConfiguration.class)
                .run(args);
    }
}
