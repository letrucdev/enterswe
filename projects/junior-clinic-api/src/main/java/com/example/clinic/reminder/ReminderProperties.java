package com.example.clinic.reminder;

import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("clinic.reminder")
public record ReminderProperties(@Positive int batchSize, String gatewayUrl) {

    boolean hasGateway() {
        return gatewayUrl != null && !gatewayUrl.isBlank();
    }
}
