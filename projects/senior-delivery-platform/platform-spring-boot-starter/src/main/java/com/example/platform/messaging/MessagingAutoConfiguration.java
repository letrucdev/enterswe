package com.example.platform.messaging;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.binder.MeterBinder;
import io.micrometer.tracing.Tracer;
import io.micrometer.tracing.propagation.Propagator;
import java.util.Objects;
import java.util.stream.Stream;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.RecoverableDataAccessException;
import org.springframework.dao.TransientDataAccessException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.CommonErrorHandler;
import org.springframework.kafka.listener.ConsumerRecordRecoverer;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.util.backoff.ExponentialBackOff;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

/** Needs the tables outbox_message and processed_message. A service that only reads can switch the outbox off. */
// #region config
@AutoConfiguration(afterName = {
        "org.springframework.boot.jdbc.autoconfigure.JdbcClientAutoConfiguration",
        "org.springframework.boot.kafka.autoconfigure.KafkaAutoConfiguration",
        "org.springframework.boot.jackson.autoconfigure.JacksonAutoConfiguration",
        "org.springframework.boot.micrometer.tracing.opentelemetry.autoconfigure.OpenTelemetryTracingAutoConfiguration"})
@ConditionalOnClass({KafkaTemplate.class, JdbcClient.class})
@ConditionalOnBean({KafkaTemplate.class, JdbcClient.class})
@EnableConfigurationProperties(PlatformMessagingProperties.class)
@EnableTransactionManagement
public class MessagingAutoConfiguration {

    @Bean
    @ConditionalOnBooleanProperty(name = "platform.messaging.outbox-enabled", matchIfMissing = true)
    @ConditionalOnMissingBean
    Outbox outbox(JdbcClient jdbc, JsonMapper json, Tracer tracer, Propagator propagator) {
        return new Outbox(jdbc, json, tracer, propagator);
    }

    @Bean
    @ConditionalOnMissingBean
    Inbox inbox(JdbcClient jdbc) {
        return new Inbox(jdbc);
    }
    // #endregion config

    @Bean
    @ConditionalOnBooleanProperty(name = "platform.messaging.outbox-enabled", matchIfMissing = true)
    @ConditionalOnMissingBean
    OutboxRelay outboxRelay(
            JdbcClient jdbc, KafkaTemplate<String, String> kafka, PlatformMessagingProperties properties) {
        return new OutboxRelay(jdbc, kafka, properties);
    }

    // #region errors
    /**
     * Tries again with longer pauses, then moves the message to "topic-dlt" so the ones behind it can continue. While the
     * database is away no message can be handled, so all of them wait instead.
     */
    @Bean
    @ConditionalOnMissingBean(CommonErrorHandler.class)
    DefaultErrorHandler kafkaErrors(KafkaTemplate<String, String> kafka, MeterRegistry meters) {
        ExponentialBackOff pauses = new ExponentialBackOff(200, 3);
        pauses.setMaxAttempts(4);
        ExponentialBackOff untilTheDatabaseIsBack = new ExponentialBackOff(200, 3);
        untilTheDatabaseIsBack.setMaxInterval(10_000);
        Counter dead = Counter.builder("platform.messages.dead")
                .description("Messages moved to a dead letter topic")
                .register(meters);
        DeadLetterPublishingRecoverer deadLetters = new DeadLetterPublishingRecoverer(kafka);
        ConsumerRecordRecoverer giveUp = (record, ex) -> {
            deadLetters.accept(record, ex);
            dead.increment();
        };
        DefaultErrorHandler handler = new DefaultErrorHandler(giveUp, pauses);
        handler.setBackOffFunction((record, ex) -> isDatabaseAway(ex) ? untilTheDatabaseIsBack : pauses);
        handler.addNotRetryableExceptions(IllegalArgumentException.class, JacksonException.class);
        return handler;
    }

    /** The listener wraps the exception, so its causes count too. */
    private static boolean isDatabaseAway(Throwable ex) {
        return Stream.iterate(ex, Objects::nonNull, Throwable::getCause)
                .anyMatch(cause -> cause instanceof CannotCreateTransactionException
                        || cause instanceof DataAccessResourceFailureException
                        || cause instanceof RecoverableDataAccessException
                        || cause instanceof TransientDataAccessException);
    }
    // #endregion errors

    /** Grows only when the relay is stuck. */
    @Bean
    @ConditionalOnBooleanProperty(name = "platform.messaging.outbox-enabled", matchIfMissing = true)
    MeterBinder outboxAge(JdbcClient jdbc) {
        return (MeterRegistry registry) -> Gauge.builder("platform.outbox.oldest", () -> jdbc.sql("""
                        SELECT coalesce(extract(epoch FROM now() - min(created_at)), 0)
                        FROM outbox_message
                        WHERE sent_at IS NULL
                        """).query(Double.class).single())
                .baseUnit("seconds")
                .description("Age of the oldest message that has not been sent")
                .register(registry);
    }

    @Configuration(proxyBeanMethods = false)
    @ConditionalOnBooleanProperty(name = "platform.jobs-enabled", matchIfMissing = true)
    @EnableScheduling
    static class Jobs {
    }
}
