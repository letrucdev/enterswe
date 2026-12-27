package com.example.platform.messaging;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchException;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.RETURNS_DEEP_STUBS;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.sql.SQLException;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import org.apache.kafka.clients.consumer.Consumer;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.listener.ListenerExecutionFailedException;
import org.springframework.kafka.listener.MessageListenerContainer;
import org.springframework.transaction.CannotCreateTransactionException;

class KafkaErrorsTest {

    private static final int MORE_THAN_THE_LIMIT = 8;

    private final SimpleMeterRegistry meters = new SimpleMeterRegistry();
    private DefaultErrorHandler errors;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void createHandler() {
        KafkaTemplate<String, String> kafka = mock(KafkaTemplate.class, RETURNS_DEEP_STUBS);
        when(kafka.send(any(ProducerRecord.class))).thenReturn(CompletableFuture.completedFuture(null));
        errors = new MessagingAutoConfiguration().kafkaErrors(kafka, meters);
    }

    // #region outage
    @Test
    void aMessageWaitsUntilTheDatabaseIsBack() {
        fail(new CannotCreateTransactionException(
                "No connection", new CannotGetJdbcConnectionException("Away", new SQLException("refused"))));

        assertThat(deadMessages()).isZero();
    }

    @Test
    void aMessageThatAlwaysFailsMakesRoomForTheNext() {
        fail(new IllegalStateException("A bug"));

        assertThat(deadMessages()).isPositive();
    }
    // #endregion outage

    private void fail(Exception cause) {
        var record = new ConsumerRecord<>("dispatch-events", 0, 7L, "41", "{}");
        // It is not running, so the handler does not really sleep between two attempts.
        MessageListenerContainer container = mock(MessageListenerContainer.class);
        for (int i = 0; i < MORE_THAN_THE_LIMIT; i++) {
            catchException(() -> errors.handleRemaining(
                    new ListenerExecutionFailedException("Failed", cause),
                    List.of(record), mock(Consumer.class), container));
        }
    }

    private double deadMessages() {
        return meters.get("platform.messages.dead").counter().count();
    }
}
