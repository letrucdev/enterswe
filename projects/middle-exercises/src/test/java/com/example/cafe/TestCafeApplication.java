package com.example.cafe;

import org.springframework.boot.SpringApplication;

/** Runs the application with the infrastructure of the tests: mvn spring-boot:test-run */
public class TestCafeApplication {

    public static void main(String[] args) {
        SpringApplication.from(CafeApplication::main)
                .with(ContainerInfrastructure.class, LocalInfrastructure.class)
                .run("--cafe.jobs-enabled=true");
    }
}
