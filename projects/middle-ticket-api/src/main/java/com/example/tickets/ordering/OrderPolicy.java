package com.example.tickets.ordering;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("tickets.order")
record OrderPolicy(@NotNull Duration hold, @Positive int maxPerCustomer, @Positive int expiryBatchSize) {
}
