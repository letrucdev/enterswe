package com.example.clinic.appointment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record BookingRequest(
        @NotNull(message = "Khung giờ là bắt buộc") Long slotId,
        @NotBlank(message = "Lý do khám là bắt buộc")
                @Size(max = Appointment.REASON_MAX, message = "Lý do khám quá dài")
                String reason) {
}
