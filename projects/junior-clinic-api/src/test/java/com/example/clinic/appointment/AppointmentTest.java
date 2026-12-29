package com.example.clinic.appointment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.clinic.account.Account;
import com.example.clinic.account.Role;
import com.example.clinic.error.BusinessException;
import com.example.clinic.error.ErrorCode;
import com.example.clinic.slot.TimeSlot;
import java.time.Duration;
import java.time.Instant;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.Test;

class AppointmentTest {

    private static final Instant START = Instant.parse("2027-03-02T02:00:00Z");
    private static final Duration NOTICE = Duration.ofHours(12);

    private final Account doctor = new Account("doctor@example.com", "hash", "Doctor", Role.DOCTOR);
    private final Account patient = new Account("patient@example.com", "hash", "Patient", Role.PATIENT);
    private final Appointment appointment =
            new Appointment(new TimeSlot(doctor, START, START.plusSeconds(1800)), patient, "Headache");

    @Test
    void aPatientCancelsUntilExactly12HoursBefore() {
        appointment.cancelByPatient(START.minus(NOTICE), NOTICE);

        assertThat(appointment.getStatus()).isEqualTo(AppointmentStatus.CANCELLED);
    }

    @Test
    void aPatientCannotCancelLater() {
        assertFailsWith(
                ErrorCode.CANCEL_TOO_LATE,
                () -> appointment.cancelByPatient(START.minus(NOTICE).plusSeconds(1), NOTICE));
        assertThat(appointment.getStatus()).isEqualTo(AppointmentStatus.BOOKED);
    }

    @Test
    void aResultIsRecordedOnlyAfterTheStart() {
        assertFailsWith(
                ErrorCode.APPOINTMENT_NOT_STARTED, () -> appointment.complete("Fine", START.minusSeconds(1)));

        appointment.complete("Fine", START);

        assertThat(appointment.getStatus()).isEqualTo(AppointmentStatus.COMPLETED);
    }

    @Test
    void aClosedAppointmentDoesNotChange() {
        appointment.cancelByReceptionist();

        assertFailsWith(ErrorCode.APPOINTMENT_CLOSED, appointment::cancelByReceptionist);
        assertFailsWith(ErrorCode.APPOINTMENT_CLOSED, () -> appointment.moveTo(appointment.getSlot()));
        assertFailsWith(ErrorCode.APPOINTMENT_CLOSED, () -> appointment.complete("Fine", START));
    }

    private static void assertFailsWith(ErrorCode expected, ThrowingCallable action) {
        assertThatThrownBy(action)
                .isInstanceOfSatisfying(BusinessException.class, ex -> assertThat(ex.code()).isEqualTo(expected));
    }
}
