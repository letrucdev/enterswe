package com.example.clinic.appointment;

import com.example.clinic.slot.TimeSlot;
import java.time.Instant;

public record AppointmentResponse(
        Long id,
        AppointmentStatus status,
        Long slotId,
        Instant startsAt,
        Instant endsAt,
        String doctorName,
        String patientName,
        String reason,
        String resultNote) {

    static AppointmentResponse of(Appointment appointment) {
        TimeSlot slot = appointment.getSlot();
        return new AppointmentResponse(
                appointment.getId(),
                appointment.getStatus(),
                slot.getId(),
                slot.getStartsAt(),
                slot.getEndsAt(),
                slot.getDoctor().getFullName(),
                appointment.getPatient().getFullName(),
                appointment.getReason(),
                appointment.getResultNote());
    }
}
