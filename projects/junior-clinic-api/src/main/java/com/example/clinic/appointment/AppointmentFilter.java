package com.example.clinic.appointment;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.data.jpa.domain.Specification;

/** Every part is optional. Days are days at the clinic, and {@code to} is included. */
public record AppointmentFilter(AppointmentStatus status, LocalDate from, LocalDate to) {

    Specification<Appointment> in(ZoneId zone) {
        return Specification.allOf(
                status == null
                        ? Specification.unrestricted()
                        : (root, query, cb) -> cb.equal(root.get("status"), status),
                from == null
                        ? Specification.unrestricted()
                        : (root, query, cb) ->
                                cb.greaterThanOrEqualTo(root.get("slot").<Instant>get("startsAt"), startOf(from, zone)),
                to == null
                        ? Specification.unrestricted()
                        : (root, query, cb) ->
                                cb.lessThan(root.get("slot").<Instant>get("startsAt"), startOf(to.plusDays(1), zone)));
    }

    private static Instant startOf(LocalDate day, ZoneId zone) {
        return day.atStartOfDay(zone).toInstant();
    }
}
