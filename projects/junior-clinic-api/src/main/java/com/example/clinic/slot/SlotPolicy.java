package com.example.clinic.slot;

import jakarta.validation.constraints.NotNull;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("clinic.slot")
public record SlotPolicy(
        @NotNull LocalTime opensAt,
        @NotNull LocalTime closesAt,
        @NotNull Duration minLength,
        @NotNull Duration maxLength) {

    /** BR-04. Opening hours are wall-clock times, so they are compared in the zone of the clinic. */
    public boolean allows(Instant startsAt, Instant endsAt, Clock clock) {
        Duration length = Duration.between(startsAt, endsAt);
        ZonedDateTime start = startsAt.atZone(clock.getZone());
        ZonedDateTime end = endsAt.atZone(clock.getZone());
        return startsAt.isAfter(clock.instant())
                && length.compareTo(minLength) >= 0
                && length.compareTo(maxLength) <= 0
                && start.toLocalDate().equals(end.toLocalDate())
                && !start.toLocalTime().isBefore(opensAt)
                && !end.toLocalTime().isAfter(closesAt);
    }
}
