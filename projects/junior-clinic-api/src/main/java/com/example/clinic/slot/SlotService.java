package com.example.clinic.slot;

import com.example.clinic.account.AccountRepository;
import com.example.clinic.auth.CurrentUser;
import com.example.clinic.error.BusinessException;
import com.example.clinic.error.ErrorCode;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class SlotService {

    private final TimeSlotRepository slots;
    private final AccountRepository accounts;
    private final SlotPolicy policy;
    private final Clock clock;

    public SlotService(TimeSlotRepository slots, AccountRepository accounts, SlotPolicy policy, Clock clock) {
        this.slots = slots;
        this.accounts = accounts;
        this.policy = policy;
        this.clock = clock;
    }

    /** BR-05 has no check here: only the exclusion constraint can see the slot another request is adding. */
    @Transactional
    public SlotResponse open(CurrentUser doctor, SlotRequest request) {
        if (!policy.allows(request.startsAt(), request.endsAt(), clock)) {
            throw new BusinessException(ErrorCode.SLOT_TIME_INVALID);
        }
        TimeSlot slot = new TimeSlot(accounts.getReferenceById(doctor.id()), request.startsAt(), request.endsAt());
        return SlotResponse.of(slots.save(slot));
    }

    @Transactional
    public void delete(CurrentUser doctor, Long slotId) {
        TimeSlot slot = slots.findByIdAndDoctorId(slotId, doctor.id())
                .orElseThrow(() -> new BusinessException(ErrorCode.SLOT_NOT_FOUND));
        if (slots.wasEverBooked(slotId)) {
            throw new BusinessException(ErrorCode.SLOT_IN_USE);
        }
        slots.delete(slot);
    }

    public List<SlotResponse> findFree(Long doctorId, LocalDate day) {
        Instant now = clock.instant();
        Instant dayStart = day.atStartOfDay(clock.getZone()).toInstant();
        Instant dayEnd = day.plusDays(1).atStartOfDay(clock.getZone()).toInstant();
        return slots.findFree(doctorId, dayStart.isAfter(now) ? dayStart : now, dayEnd);
    }
}
