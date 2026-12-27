package com.example.clinic.reminder;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.clinic.IntegrationTest;
import com.example.clinic.account.Role;
import java.time.Duration;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.assertj.core.api.InstanceOfAssertFactories;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.client.ResourceAccessException;

class ReminderJobIT extends IntegrationTest {

    @Autowired
    private ReminderJob job;

    @Autowired
    private ReminderClaims claims;

    @Autowired
    private TransactionTemplate transaction;

    private TestUser doctor;
    private TestUser patient;

    @BeforeEach
    void createUsers() {
        doctor = user("doctor", Role.DOCTOR);
        patient = user("patient", Role.PATIENT);
    }

    @Test
    void remindsOnlyBookedAppointmentsOfTomorrow() {
        // 07:00 at the clinic tomorrow is still today in UTC.
        Long early = book(patient, openSlot(doctor, TOMORROW, "07:00", "07:30"));
        book(patient, openSlot(doctor, TODAY, "18:00", "18:30"));
        book(patient, openSlot(doctor, TOMORROW.plusDays(1), "07:00", "07:30"));
        Long cancelled = book(patient, openSlot(doctor, TOMORROW, "10:00", "10:30"));
        jdbc.sql("UPDATE appointment SET status = 'CANCELLED' WHERE id = ?").param(cancelled).update();

        job.sendForTomorrow();
        job.sendForTomorrow();

        assertThat(gateway.sent()).extracting(Reminder::appointmentId).containsExactly(early);
    }

    // #region parallel
    /** Holds the first claim open, so the two always overlap. Without SKIP LOCKED the second would wait and time out. */
    @Test
    void aSecondJobSkipsWhatTheFirstIsClaiming() throws Exception {
        book(patient, openSlot(doctor, TOMORROW, "09:00", "09:30"));
        book(patient, openSlot(doctor, TOMORROW, "10:00", "10:30"));

        try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
            transaction.executeWithoutResult(status -> {
                assertThat(claims.claimForTomorrow()).hasSize(2);
                assertThat(pool.submit(claims::claimForTomorrow))
                        .succeedsWithin(Duration.ofSeconds(5))
                        .asInstanceOf(InstanceOfAssertFactories.LIST)
                        .isEmpty();
            });
        }

        assertThat(claims.claimForTomorrow()).isEmpty();
    }
    // #endregion parallel

    @Test
    void aFailedReminderIsSentByTheNextRun() {
        Long id = book(patient, openSlot(doctor, TOMORROW, "09:00", "09:30"));
        gateway.behave(reminder -> {
            throw new ResourceAccessException("no answer");
        });
        job.sendForTomorrow();
        assertThat(gateway.sent()).isEmpty();

        gateway.behave(reminder -> {});
        job.sendForTomorrow();

        assertThat(gateway.sent()).extracting(Reminder::appointmentId).containsExactly(id);
    }

    @Test
    void aMovedAppointmentIsRemindedAgain() {
        Long id = book(patient, openSlot(doctor, TOMORROW, "09:00", "09:30"));
        job.sendForTomorrow();
        Long newSlot = openSlot(doctor, TOMORROW, "15:00", "15:30");

        assertThat(user("reception", Role.RECEPTIONIST)
                        .post("/api/v1/appointments/" + id + "/move", "{\"slotId\": %d}".formatted(newSlot)))
                .hasStatusOk();
        job.sendForTomorrow();

        assertThat(gateway.sent()).extracting(Reminder::startsAt)
                .containsExactly(at(TOMORROW, "09:00"), at(TOMORROW, "15:00"));
    }
}
