package com.example.clinic.appointment;

import com.example.clinic.auth.CurrentUser;
import org.springframework.data.jpa.domain.Specification;

/** BR-11 in one place. Every read and every change of an appointment starts from {@link #visibleTo}. */
final class AppointmentAccess {

    private AppointmentAccess() {
    }

    static Specification<Appointment> visibleTo(CurrentUser user) {
        return switch (user.role()) {
            case PATIENT -> (root, query, cb) -> cb.equal(root.get("patient").get("id"), user.id());
            case DOCTOR -> (root, query, cb) -> cb.equal(root.get("slot").get("doctor").get("id"), user.id());
            case RECEPTIONIST -> Specification.unrestricted();
        };
    }
}
