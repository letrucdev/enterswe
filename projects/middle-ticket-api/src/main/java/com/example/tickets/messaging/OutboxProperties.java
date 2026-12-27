package com.example.tickets.messaging;

import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("tickets.outbox")
record OutboxProperties(@Positive int batchSize) {
}
