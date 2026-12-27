package com.example.clinic.appointment;

import jakarta.validation.constraints.NotNull;

public record MoveRequest(@NotNull(message = "Khung giờ mới là bắt buộc") Long slotId) {
}
