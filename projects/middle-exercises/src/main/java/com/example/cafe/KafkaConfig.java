package com.example.cafe;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaAdmin.NewTopics;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.support.converter.RecordMessageConverter;
import org.springframework.kafka.support.converter.StringJacksonJsonMessageConverter;
import org.springframework.util.backoff.ExponentialBackOff;
import tools.jackson.databind.json.JsonMapper;

@Configuration(proxyBeanMethods = false)
class KafkaConfig {

    // #region json
    /** Turns the JSON text into the parameter type of the listener. */
    @Bean
    RecordMessageConverter jsonMessages(JsonMapper json) {
        return new StringJacksonJsonMessageConverter(json);
    }
    // #endregion json

    // #region errors
    /** Three more attempts with longer pauses, then the message goes to "<topic>-dlt" and the next one gets its turn. */
    @Bean
    DefaultErrorHandler errorHandler(KafkaTemplate<String, String> kafka) {
        ExponentialBackOff pauses = new ExponentialBackOff(100, 2);
        pauses.setMaxAttempts(3);
        return new DefaultErrorHandler(new DeadLetterPublishingRecoverer(kafka), pauses);
    }
    // #endregion errors

    @Bean
    NewTopics topics() {
        return new NewTopics(
                TopicBuilder.name("sales").partitions(3).build(),
                TopicBuilder.name("sales-dlt").partitions(3).build(),
                TopicBuilder.name("pickups").partitions(3).build(),
                TopicBuilder.name("members").partitions(3).build());
    }
}
