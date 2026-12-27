package com.example.delivery.order.message;

import java.time.Duration;
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaAdmin.NewTopics;

/** This service is deployed first, so it creates every topic. A consumer notices a later topic only after minutes. */
@Configuration(proxyBeanMethods = false)
public class Topics {

    public static final String COMMANDS = "dispatch-commands";
    public static final String DISPATCH_EVENTS = "dispatch-events";
    public static final String DELIVERY_EVENTS = "delivery-events";

    private static final int PARTITIONS = 3;
    /** Commands carry addresses, so they do not stay longer than an outage may last. */
    private static final Duration COMMAND_RETENTION = Duration.ofDays(3);

    @Bean
    NewTopics deliveryTopics() {
        return new NewTopics(
                TopicBuilder.name(COMMANDS)
                        .partitions(PARTITIONS)
                        .config(TopicConfig.RETENTION_MS_CONFIG, String.valueOf(COMMAND_RETENTION.toMillis()))
                        .build(),
                topic(DISPATCH_EVENTS),
                topic(DELIVERY_EVENTS),
                topic(COMMANDS + "-dlt"),
                topic(DISPATCH_EVENTS + "-dlt"),
                topic(DELIVERY_EVENTS + "-dlt"));
    }

    private static NewTopic topic(String name) {
        return TopicBuilder.name(name).partitions(PARTITIONS).build();
    }
}
