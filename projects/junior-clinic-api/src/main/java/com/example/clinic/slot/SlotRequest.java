package com.example.clinic.slot;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;

public record SlotRequest(
        @NotNull(message = "Start time is required") Instant startsAt,
        @NotNull(message = "End time is required") Instant endsAt) {
}
