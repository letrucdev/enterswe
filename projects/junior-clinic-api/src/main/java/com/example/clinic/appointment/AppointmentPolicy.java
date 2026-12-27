package com.example.clinic.appointment;

import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("clinic.appointment")
public record AppointmentPolicy(@NotNull Duration minCancelNotice) {
}
