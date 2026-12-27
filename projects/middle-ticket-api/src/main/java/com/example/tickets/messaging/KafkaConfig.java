package com.example.tickets.messaging;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaAdmin.NewTopics;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.ExponentialBackOff;
import tools.jackson.core.JacksonException;

@Configuration(proxyBeanMethods = false)
class KafkaConfig {

    private static final int PARTITIONS = 6;
    private static final String DEAD_LETTER = "-dlt";

    // #region errors
    /** Tries again with longer pauses, then moves the message to "topic-dlt" so the ones behind it can continue. */
    @Bean
    DefaultErrorHandler kafkaErrors(KafkaTemplate<String, String> kafka) {
        ExponentialBackOff pauses = new ExponentialBackOff(200, 3);
        pauses.setMaxAttempts(4);
        DefaultErrorHandler handler = new DefaultErrorHandler(new DeadLetterPublishingRecoverer(kafka), pauses);
        // These fail the same way every time.
        handler.addNotRetryableExceptions(IllegalArgumentException.class, JacksonException.class);
        return handler;
    }
    // #endregion errors

    @Bean
    NewTopics topics() {
        return new NewTopics(
                topic(Topics.ORDERS), topic(Topics.ORDERS + DEAD_LETTER),
                topic(Topics.PAYMENTS), topic(Topics.PAYMENTS + DEAD_LETTER));
    }

    private static NewTopic topic(String name) {
        return TopicBuilder.name(name).partitions(PARTITIONS).build();
    }
}
