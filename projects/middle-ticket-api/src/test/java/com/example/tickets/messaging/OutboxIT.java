package com.example.tickets.messaging;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.tickets.IntegrationTest;
import io.micrometer.core.instrument.MeterRegistry;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.serialization.StringSerializer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.transaction.IllegalTransactionStateException;
import org.springframework.transaction.support.TransactionTemplate;

class OutboxIT extends IntegrationTest {

    @Autowired
    private Outbox outbox;

    @Autowired
    private OutboxRelay relay;

    @Autowired
    private OutboxProperties properties;

    @Autowired
    private MeterRegistry registry;

    @Autowired
    private TransactionTemplate transaction;

    @Test
    void aMessageNeedsATransaction() {
        assertThatThrownBy(() -> outbox.add(Topics.ORDERS, 1, new Note("a")))
                .isInstanceOf(IllegalTransactionStateException.class);
    }

    @Test
    void aRollbackTakesTheMessageWithIt() {
        transaction.executeWithoutResult(status -> {
            outbox.add(Topics.ORDERS, 1, new Note("a"));
            status.setRollbackOnly();
        });

        assertThat(relay.relay()).isZero();
    }

    // #region down
    @Test
    void messagesWaitWhileKafkaIsAway() {
        add("a", "b");

        assertThat(relayWithoutBroker().relay()).isZero();
        assertThat(waiting()).isEqualTo(2);

        assertThat(relay.relay()).isEqualTo(2);
        assertThat(waiting()).isZero();
    }
    // #endregion down

    @Test
    void onlyOneServerSendsAtATime() {
        add("a", "b");

        transaction.executeWithoutResult(status -> {
            assertThat(relay.relay()).isEqualTo(2);
            assertThat(CompletableFuture.supplyAsync(relay::relay))
                    .succeedsWithin(Duration.ofSeconds(5))
                    .isEqualTo(0);
        });
    }

    @Test
    void theMetricShowsTheOldestWaitingMessage() {
        add("a");
        jdbc.sql("UPDATE outbox_message SET created_at = now() - interval '90 seconds'").update();

        assertThat(registry.get(OutboxMetrics.OLDEST).gauge().value()).isBetween(90.0, 100.0);
    }

    private void add(String... texts) {
        transaction.executeWithoutResult(status ->
                List.of(texts).forEach(text -> outbox.add(Topics.ORDERS, text, new Note(text))));
    }

    private long waiting() {
        return jdbc.sql("SELECT count(*) FROM outbox_message WHERE sent_at IS NULL").query(Long.class).single();
    }

    private OutboxRelay relayWithoutBroker() {
        var factory = new DefaultKafkaProducerFactory<>(
                Map.<String, Object>of(
                        ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:1",
                        ProducerConfig.MAX_BLOCK_MS_CONFIG, 300),
                new StringSerializer(),
                new StringSerializer());
        return new OutboxRelay(jdbc, new KafkaTemplate<>(factory), properties);
    }

    record Note(String text) {
    }
}
