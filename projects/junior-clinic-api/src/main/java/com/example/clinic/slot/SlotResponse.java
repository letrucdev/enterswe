package com.example.clinic.slot;

import java.time.Instant;

public record SlotResponse(Long id, Long doctorId, Instant startsAt, Instant endsAt) {

    static SlotResponse of(TimeSlot slot) {
        return new SlotResponse(slot.getId(), slot.getDoctor().getId(), slot.getStartsAt(), slot.getEndsAt());
    }
}
