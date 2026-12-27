package com.example.library.config;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("library.loan")
public record LoanPolicy(@Positive int maxOpenLoans, @NotNull Duration period) {
}
