package com.example.clinic.appointment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record BookingRequest(
        @NotNull(message = "Time slot is required") Long slotId,
        @NotBlank(message = "Reason is required")
                @Size(max = Appointment.REASON_MAX, message = "Reason is too long")
                String reason) {
}
