package com.example.cafe.examples.reservation;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;

// #region request
public record ReservationRequest(
        @NotBlank(message = "Guest name is required")
        String guestName,

        @Min(value = 1, message = "At least 1 guest is needed")
        @Max(value = 12, message = "At most 12 guests")
        int guests,

        @NotNull(message = "Arrival time is required")
        @Future(message = "Arrival time must be in the future")
        Instant arrivesAt) {
}
// #endregion request
