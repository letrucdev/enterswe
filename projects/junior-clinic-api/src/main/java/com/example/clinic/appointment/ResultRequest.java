package com.example.clinic.appointment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResultRequest(
        @NotBlank(message = "Kết quả khám là bắt buộc")
                @Size(max = Appointment.RESULT_NOTE_MAX, message = "Kết quả khám quá dài")
                String resultNote) {
}
