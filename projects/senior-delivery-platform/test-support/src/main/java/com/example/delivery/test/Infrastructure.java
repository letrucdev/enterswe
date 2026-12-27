package com.example.delivery.test;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.test.EmbeddedKafkaKraftBroker;
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.testcontainers.kafka.KafkaContainer;
import org.testcontainers.postgresql.PostgreSQLContainer;

/** PostgreSQL and Kafka in Docker, or with the profile no-docker an installed PostgreSQL and a Kafka in this process. */
@TestConfiguration(proxyBeanMethods = false)
public class Infrastructure {

    @Bean
    @Primary
    public MutableClock mutableClock() {
        return new MutableClock(MutableClock.START);
    }

    @Bean
    public TestIssuer testIssuer() throws Exception {
        return new TestIssuer();
    }

    @Bean
    DynamicPropertyRegistrar issuerAddress(TestIssuer issuer) {
        return registry -> {
            registry.add("spring.security.oauth2.resourceserver.jwt.issuer-uri", issuer::uri);
            registry.add("OIDC_ISSUER", issuer::uri);
        };
    }

    @Configuration(proxyBeanMethods = false)
    @Profile("!no-docker")
    static class Containers {

        @Bean
        @ServiceConnection
        PostgreSQLContainer postgres() {
            return new PostgreSQLContainer("postgres:17-alpine");
        }

        @Bean
        @ServiceConnection
        KafkaContainer kafka() {
            return new KafkaContainer("apache/kafka-native:4.4.0");
        }
    }

    @Configuration(proxyBeanMethods = false)
    @Profile("no-docker")
    static class Local {

        @Bean
        EmbeddedKafkaKraftBroker kafka() {
            return new EmbeddedKafkaKraftBroker(1, 1);
        }

        @Bean
        DynamicPropertyRegistrar kafkaAddress(EmbeddedKafkaKraftBroker kafka) {
            return registry -> registry.add("spring.kafka.bootstrap-servers", kafka::getBrokersAsString);
        }
    }
}
