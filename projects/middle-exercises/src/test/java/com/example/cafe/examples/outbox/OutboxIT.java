package com.example.cafe.examples.outbox;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.serialization.StringSerializer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.transaction.IllegalTransactionStateException;

class OutboxIT extends IntegrationTest {

    @Autowired
    private PickupService pickups;

    @Autowired
    private Outbox outbox;

    @Autowired
    private OutboxRelay relay;

    // #region rollback
    @Test
    void theOrderAndItsMessageShareOneFate() {
        transaction.executeWithoutResult(status -> {
            pickups.place("q1", "Peach tea");
            status.setRollbackOnly();
        });
        assertThat(relay.relay()).isZero();

        pickups.place("q1", "Peach tea");
        assertThat(relay.relay()).isEqualTo(1);
        assertThat(relay.relay()).isZero();
    }

    @Test
    void aMessageWithoutATransactionIsRefused() {
        assertThatThrownBy(() -> outbox.add("pickups", 1, "x")).isInstanceOf(IllegalTransactionStateException.class);
    }
    // #endregion rollback

    // #region away
    @Test
    void theMessageWaitsWhileKafkaIsAway() {
        pickups.place("q1", "Peach tea");

        assertThatThrownBy(() -> transaction.execute(status -> relayWithoutBroker().relay()));

        assertThat(relay.relay()).isEqualTo(1);
    }
    // #endregion away

    @Test
    void onlyOneServerSendsAtATime() {
        pickups.place("q1", "Peach tea");

        transaction.executeWithoutResult(status -> {
            assertThat(relay.relay()).isEqualTo(1);
            assertThat(CompletableFuture.supplyAsync(relay::relay)).succeedsWithin(Duration.ofSeconds(5)).isEqualTo(0);
        });
    }

    private OutboxRelay relayWithoutBroker() {
        return new OutboxRelay(jdbc, new KafkaTemplate<>(new DefaultKafkaProducerFactory<>(
                Map.<String, Object>of(
                        ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:1",
                        ProducerConfig.MAX_BLOCK_MS_CONFIG, 300),
                new StringSerializer(),
                new StringSerializer())));
    }
}
