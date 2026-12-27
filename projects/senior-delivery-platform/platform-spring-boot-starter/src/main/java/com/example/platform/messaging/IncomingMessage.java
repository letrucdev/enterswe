package com.example.platform.messaging;

import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.apache.kafka.clients.consumer.ConsumerRecord;

/** What every message carries: an id to recognise a repeat, a type to choose what to do, and JSON. */
public record IncomingMessage(UUID id, String type, String payload) {

    public static final String ID_HEADER = "message-id";
    public static final String TYPE_HEADER = "message-type";

    public static IncomingMessage of(ConsumerRecord<String, String> record) {
        return new IncomingMessage(
                UUID.fromString(header(record, ID_HEADER)), header(record, TYPE_HEADER), record.value());
    }

    private static String header(ConsumerRecord<String, String> record, String name) {
        var header = record.headers().lastHeader(name);
        if (header == null) {
            throw new IllegalArgumentException("Message without header " + name);
        }
        return new String(header.value(), StandardCharsets.UTF_8);
    }
}
