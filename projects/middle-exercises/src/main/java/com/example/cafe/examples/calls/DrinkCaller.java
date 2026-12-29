package com.example.cafe.examples.calls;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

// #region send
@Component
class DrinkCaller {

    private final KafkaTemplate<String, String> kafka;

    DrinkCaller(KafkaTemplate<String, String> kafka) {
        this.kafka = kafka;
    }

    void call(String branch, String drink) {
        kafka.send("drink-calls", branch, drink).join();
    }
}
// #endregion send
