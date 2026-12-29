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
            throw new IllegalArgumentException("Không rõ món");
        }
        log.info("Pha {} cho {}, partition {}, offset {}",
                call.value(), call.key(), call.partition(), call.offset());
    }
    // #endregion make

    // #region others
    @KafkaListener(topics = "drink-calls", groupId = "screen")
    void show(ConsumerRecord<String, String> call) {
        log.info("Màn hình hiện {}", call.value());
    }
    // #endregion others

    // #region review
    @KafkaListener(topics = "drink-calls-dlt", groupId = "call-review")
    void review(ConsumerRecord<String, String> call) {
        log.warn("Cần người xem message của {}", call.key());
    }
    // #endregion review
}
