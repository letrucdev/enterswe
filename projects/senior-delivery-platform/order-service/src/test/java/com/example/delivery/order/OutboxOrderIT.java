package com.example.delivery.order;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.example.platform.messaging.Outbox;
import com.example.platform.messaging.OutboxRelay;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.errors.TimeoutException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.support.TransactionTemplate;

class OutboxOrderIT extends OrderTestBase {

    record First(int number) {
    }

    record Second(int number) {
    }

    @MockitoBean
    private KafkaTemplate<String, String> kafka;

    @Autowired
    private Outbox outbox;

    @Autowired
    private OutboxRelay relay;

    @Autowired
    private TransactionTemplate transaction;

    private final List<String> arrived = new ArrayList<>();

    // #region order
    @Test
    void aMessageNeverOvertakesAnEarlierOneOfTheSameDelivery() {
        transaction.executeWithoutResult(status -> {
            outbox.add("dispatch-events", 41, new First(1));
            outbox.add("dispatch-events", 41, new Second(2));
            outbox.add("dispatch-events", 42, new First(3));
        });

        brokerLoses("{\"number\":1}");
        relay.relay();
        assertThat(arrived).containsExactly("{\"number\":3}");

        brokerLoses("nothing");
        relay.relay();
        relay.relay();
        assertThat(arrived).containsExactly("{\"number\":3}", "{\"number\":1}", "{\"number\":2}");
    }
    // #endregion order

    private void brokerLoses(String payload) {
        when(kafka.send(any(ProducerRecord.class))).thenAnswer(call -> {
            ProducerRecord<String, String> record = call.getArgument(0);
            if (record.value().equals(payload)) {
                return CompletableFuture.failedFuture(new TimeoutException("The broker is away"));
            }
            arrived.add(record.value());
            return CompletableFuture.completedFuture(null);
        });
    }
}
