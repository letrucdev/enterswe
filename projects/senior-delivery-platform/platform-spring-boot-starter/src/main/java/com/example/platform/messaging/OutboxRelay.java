package com.example.platform.messaging;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.KafkaException;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;

/** Sends waiting messages in the order they were written. A crash can send some of them twice. */
public class OutboxRelay {

    private static final Logger log = LoggerFactory.getLogger(OutboxRelay.class);
    private static final long LOCK_ID = 7_301_001;

    private final JdbcClient jdbc;
    private final KafkaTemplate<String, String> kafka;
    private final PlatformMessagingProperties properties;

    OutboxRelay(JdbcClient jdbc, KafkaTemplate<String, String> kafka, PlatformMessagingProperties properties) {
        this.jdbc = jdbc;
        this.kafka = kafka;
        this.properties = properties;
    }

    @Scheduled(fixedDelayString = "${platform.messaging.interval:200ms}")
    @Transactional
    public int relay() {
        // One instance at a time. Two would mix up the order.
        if (!jdbc.sql("SELECT pg_try_advisory_xact_lock(?)").param(LOCK_ID).query(Boolean.class).single()) {
            return 0;
        }
        List<Waiting> batch = jdbc.sql("""
                SELECT id, message_id, topic, message_key, type, payload, traceparent
                FROM outbox_message
                WHERE sent_at IS NULL
                ORDER BY id
                LIMIT ?
                """).param(properties.batchSize()).query(Waiting.class).list();
        List<Long> sent = sendInOrder(batch);
        if (!sent.isEmpty()) {
            jdbc.sql("UPDATE outbox_message SET sent_at = now() WHERE id IN (:ids)").param("ids", sent).update();
        }
        return sent.size();
    }

    private List<Long> sendInOrder(List<Waiting> batch) {
        List<Long> sent = new ArrayList<>();
        try {
            List<CompletableFuture<?>> answers = new ArrayList<>();
            for (Waiting message : batch) {
                answers.add(kafka.send(message.toRecord()));
            }
            for (int i = 0; i < batch.size(); i++) {
                answers.get(i).join();
                sent.add(batch.get(i).id());
            }
        } catch (CompletionException | KafkaException ex) {
            log.warn("Outbox stopped after {} of {} messages: {}", sent.size(), batch.size(), ex.getMessage());
        }
        return sent;
    }

    record Waiting(
            Long id, UUID messageId, String topic, String messageKey, String type, String payload, String traceparent) {

        ProducerRecord<String, String> toRecord() {
            ProducerRecord<String, String> record = new ProducerRecord<>(topic, messageKey, payload);
            record.headers().add(IncomingMessage.ID_HEADER, bytes(messageId.toString()));
            record.headers().add(IncomingMessage.TYPE_HEADER, bytes(type));
            if (traceparent != null) {
                record.headers().add(Outbox.TRACE_HEADER, bytes(traceparent));
            }
            return record;
        }

        private static byte[] bytes(String text) {
            return text.getBytes(StandardCharsets.UTF_8);
        }
    }
}
