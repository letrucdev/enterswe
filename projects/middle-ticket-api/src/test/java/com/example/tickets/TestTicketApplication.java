package com.example.tickets;

import org.springframework.boot.SpringApplication;

/** Runs the application with the infrastructure of the tests: mvn spring-boot:test-run */
public class TestTicketApplication {

    public static void main(String[] args) {
        SpringApplication.from(TicketApplication::main)
                .with(ContainerInfrastructure.class, LocalInfrastructure.class)
                .run("--tickets.jobs-enabled=true", "--spring.datasource.hikari.maximum-pool-size=20");
    }
}
