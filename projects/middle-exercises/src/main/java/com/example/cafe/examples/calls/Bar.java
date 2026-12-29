package com.example.cafe.examples.calls;

import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
class Bar {

    private static final Logger log = LoggerFactory.getLogger(Bar.class);

    // #region make
    @KafkaListener(topics = "drink-calls", groupId = "bar")
    void make(ConsumerRecord<String, String> call) {
        if (call.value().isBlank()) {
            throw new IllegalArgumentException("Unknown drink");
        }
        log.info("Making {} for {}, partition {}, offset {}",
                call.value(), call.key(), call.partition(), call.offset());
    }
    // #endregion make

    // #region others
    @KafkaListener(topics = "drink-calls", groupId = "screen")
    void show(ConsumerRecord<String, String> call) {
        log.info("The screen shows {}", call.value());
    }
    // #endregion others

    // #region review
    @KafkaListener(topics = "drink-calls-dlt", groupId = "call-review")
    void review(ConsumerRecord<String, String> call) {
        log.warn("Someone must check the message of {}", call.key());
    }
    // #endregion review
}
