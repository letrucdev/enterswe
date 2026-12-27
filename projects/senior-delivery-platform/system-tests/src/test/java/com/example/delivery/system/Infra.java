package com.example.delivery.system;

import com.example.delivery.test.TestIssuer;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.kafka.test.EmbeddedKafkaKraftBroker;
import org.testcontainers.kafka.KafkaContainer;
import org.testcontainers.postgresql.PostgreSQLContainer;

/** What the services need around them. Containers, or with the profile no-docker an installed PostgreSQL. */
final class Infra implements AutoCloseable {

    private static final String USER = "delivery";
    private static final String PASSWORD = "delivery";
    private static final List<String> DATABASES = List.of("system_orders", "system_dispatch", "system_tracking");

    private final String postgres;
    private final String kafka;
    private final AutoCloseable closeKafka;
    private final AutoCloseable closePostgres;
    final TestIssuer issuer;

    Infra() throws Exception {
        issuer = new TestIssuer();
        if (String.valueOf(System.getenv("SPRING_PROFILES_ACTIVE")).contains("no-docker")) {
            postgres = System.getenv().getOrDefault("TEST_DB_HOST", "localhost:5432");
            closePostgres = () -> { };
            EmbeddedKafkaKraftBroker broker = new EmbeddedKafkaKraftBroker(1, 1);
            broker.afterPropertiesSet();
            kafka = broker.getBrokersAsString();
            closeKafka = broker::destroy;
        } else {
            PostgreSQLContainer database =
                    new PostgreSQLContainer("postgres:17-alpine").withUsername(USER).withPassword(PASSWORD);
            database.start();
            postgres = database.getHost() + ":" + database.getFirstMappedPort();
            closePostgres = database;
            for (String name : DATABASES) {
                database("postgres").sql("CREATE DATABASE " + name).update();
            }
            KafkaContainer broker = new KafkaContainer("apache/kafka-native:4.4.0");
            broker.start();
            kafka = broker.getBootstrapServers();
            closeKafka = broker;
        }
        for (String name : DATABASES) {
            database(name).sql("DROP SCHEMA public CASCADE").update();
            database(name).sql("CREATE SCHEMA public").update();
        }
    }

    JdbcClient database(String name) {
        return JdbcClient.create(new DriverManagerDataSource(url(name), USER, PASSWORD));
    }

    Map<String, String> environment(String database) {
        return Map.of(
                "DB_URL", url(database),
                "DB_USERNAME", USER,
                "DB_PASSWORD", PASSWORD,
                "DB_POOL", "8",
                "KAFKA_SERVERS", kafka,
                "OIDC_ISSUER", issuer.uri());
    }

    private String url(String database) {
        return "jdbc:postgresql://" + postgres + "/" + database;
    }

    @Override
    public void close() throws Exception {
        closeKafka.close();
        closePostgres.close();
        issuer.close();
    }
}
