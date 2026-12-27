package com.example.cafe.config;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalTime;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("cafe")
public record CafeProperties(
        @NotBlank String name,
        @NotNull @DateTimeFormat(pattern = "HH:mm") LocalTime opensAt,
        @NotNull @DateTimeFormat(pattern = "HH:mm") LocalTime closesAt) {

    public boolean isOpenAt(LocalTime time) {
        return !time.isBefore(opensAt) && time.isBefore(closesAt);
    }
}
