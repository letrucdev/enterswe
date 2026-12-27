package com.example.clinic.slot;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;

public record SlotRequest(
        @NotNull(message = "Giờ bắt đầu là bắt buộc") Instant startsAt,
        @NotNull(message = "Giờ kết thúc là bắt buộc") Instant endsAt) {
}
