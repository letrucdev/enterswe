package com.example.cafe.examples.calls;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaAdmin.NewTopics;

@Configuration(proxyBeanMethods = false)
class CallTopics {

    // #region topics
    @Bean
    NewTopics drinkCallTopics() {
        return new NewTopics(
                TopicBuilder.name("drink-calls").partitions(3).build(),
                TopicBuilder.name("drink-calls-dlt").partitions(3).build());
    }
    // #endregion topics
}
