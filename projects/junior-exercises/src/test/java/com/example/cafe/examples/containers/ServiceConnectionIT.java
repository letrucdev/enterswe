package com.example.cafe.examples.containers;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

// #region connection
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class ServiceConnectionIT {

    @Autowired
    private JdbcClient jdbc;

    @Test
    void theApplicationTalksToTheContainer() {
        String database = jdbc.sql("SELECT current_database()").query(String.class).single();

        System.out.println("Database: " + database);
        assertThat(database).isNotBlank();
    }
}
// #endregion connection
