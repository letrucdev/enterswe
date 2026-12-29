package com.example.cafe.examples.receipt;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("receipt")
public record ReceiptProperties(
        @NotBlank @DefaultValue("Thank you for your visit") String footer,
        @Positive @DefaultValue("32") int width) {
}
