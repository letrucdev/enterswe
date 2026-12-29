package com.example.clinic.appointment;

import jakarta.validation.constraints.NotNull;

public record MoveRequest(@NotNull(message = "New time slot is required") Long slotId) {
}
