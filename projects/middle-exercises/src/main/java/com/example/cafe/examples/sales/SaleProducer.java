package com.example.cafe.examples.sales;

import java.util.concurrent.CompletableFuture;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
class SaleProducer {

    static final String TOPIC = "sales";

    private final KafkaTemplate<String, String> kafka;
    private final JsonMapper json;

    SaleProducer(KafkaTemplate<String, String> kafka, JsonMapper json) {
        this.kafka = kafka;
        this.json = json;
    }

    // #region send
    /** The key picks the partition: sales of one branch stay in order. */
    CompletableFuture<?> send(SalePaid sale) {
        return kafka.send(TOPIC, sale.branch(), json.writeValueAsString(sale));
    }
    // #endregion send
}
