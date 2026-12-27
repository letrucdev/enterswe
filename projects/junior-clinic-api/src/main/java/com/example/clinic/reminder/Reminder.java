package com.example.clinic.reminder;

import java.time.Instant;

public record Reminder(Long appointmentId, int version, String email, Instant startsAt) {

    /** Stays the same when one reminder is sent again, and changes when the appointment moves. */
    String idempotencyKey() {
        return "appointment-" + appointmentId + "-" + startsAt.getEpochSecond();
    }
}
