package com.example.tickets;

import com.github.fppt.jedismock.RedisServer;
import java.io.IOException;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.test.EmbeddedKafkaKraftBroker;
import org.springframework.test.context.DynamicPropertyRegistrar;

/** For machines without Docker: a real Kafka broker in this process, and a Redis written in Java. */
@TestConfiguration(proxyBeanMethods = false)
@Profile("no-docker")
public class LocalInfrastructure {

    @Bean
    EmbeddedKafkaKraftBroker kafka() {
        return new EmbeddedKafkaKraftBroker(1, 1);
    }

    @Bean(initMethod = "start", destroyMethod = "stop")
    RedisServer redis() throws IOException {
        return RedisServer.newRedisServer();
    }

    @Bean
    DynamicPropertyRegistrar addresses(EmbeddedKafkaKraftBroker kafka, RedisServer redis) {
        return registry -> {
            registry.add("spring.kafka.bootstrap-servers", kafka::getBrokersAsString);
            registry.add("spring.data.redis.port", redis::getBindPort);
        };
    }
}
