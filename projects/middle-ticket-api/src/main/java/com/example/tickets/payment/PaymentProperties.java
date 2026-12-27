package com.example.tickets.payment;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("tickets.payment")
record PaymentProperties(String gatewayUrl, @NotBlank String webhookSecret) {

    boolean hasGateway() {
        return gatewayUrl != null && !gatewayUrl.isBlank();
    }

    /** A record prints every component by default, the secret included. */
    @Override
    public String toString() {
        return "PaymentProperties[gatewayUrl=" + gatewayUrl + "]";
    }
}
