package com.example.cafe.examples.containers;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.DisabledIfEnvironmentVariable;
import org.testcontainers.postgresql.PostgreSQLContainer;

@DisabledIfEnvironmentVariable(named = "SPRING_PROFILES_ACTIVE", matches = ".*local-db.*",
        disabledReason = "The local-db profile is for machines without Docker")
class FirstContainerIT {

    @Test
    void startsARealPostgres() throws SQLException {
        // #region first
        try (var postgres = new PostgreSQLContainer("postgres:17-alpine")) {
            postgres.start();
            System.out.println(postgres.getJdbcUrl());

            try (Connection connection = DriverManager.getConnection(
                            postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword());
                    ResultSet one = connection.createStatement().executeQuery("SELECT 1 + 1")) {
                one.next();
                assertThat(one.getInt(1)).isEqualTo(2);
            }
        }
        // #endregion first
    }
}
