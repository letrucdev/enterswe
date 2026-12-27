package com.example.clinic.slot;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface TimeSlotRepository extends JpaRepository<TimeSlot, Long> {

    Optional<TimeSlot> findByIdAndDoctorId(Long id, Long doctorId);

    /** Reads four columns into the response. No entity is loaded or tracked. */
    @Query("""
            select new com.example.clinic.slot.SlotResponse(s.id, s.doctor.id, s.startsAt, s.endsAt)
            from TimeSlot s
            where s.doctor.id = :doctorId
              and s.startsAt >= :from
              and s.startsAt < :to
              and not exists (
                  select 1
                  from Appointment a
                  where a.slot = s
                    and a.status <> com.example.clinic.appointment.AppointmentStatus.CANCELLED)
            order by s.startsAt
            """)
    List<SlotResponse> findFree(Long doctorId, Instant from, Instant to);

    @Query("select count(a) > 0 from Appointment a where a.slot.id = :slotId")
    boolean wasEverBooked(Long slotId);
}
