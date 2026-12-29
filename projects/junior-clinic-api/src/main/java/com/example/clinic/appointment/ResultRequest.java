package com.example.clinic.appointment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResultRequest(
        @NotBlank(message = "Result is required")
                @Size(max = Appointment.RESULT_NOTE_MAX, message = "Result is too long")
                String resultNote) {
}
