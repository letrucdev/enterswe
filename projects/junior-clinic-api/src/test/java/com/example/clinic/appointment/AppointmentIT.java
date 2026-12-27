package com.example.clinic.appointment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.clinic.IntegrationTest;
import com.example.clinic.account.Role;
import jakarta.persistence.EntityManagerFactory;
import java.util.List;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import org.springframework.transaction.support.TransactionTemplate;

class AppointmentIT extends IntegrationTest {

    private static final String APPOINTMENTS = "/api/v1/appointments";

    @Autowired
    private AppointmentRepository appointments;

    @Autowired
    private TransactionTemplate transaction;

    @Autowired
    private EntityManagerFactory entityManagers;

    private TestUser doctor;
    private TestUser patient;
    private TestUser receptionist;

    @BeforeEach
    void createUsers() {
        doctor = user("doctor", Role.DOCTOR);
        patient = user("patient", Role.PATIENT);
        receptionist = user("reception", Role.RECEPTIONIST);
    }

    @Test
    void aPatientBooksAFreeSlot() {
        Long slot = openSlot(doctor, TOMORROW, "09:00", "09:30");

        assertThat(patient.post(APPOINTMENTS, booking(slot)))
                .hasStatus(HttpStatus.CREATED)
                .bodyJson()
                .extractingPath("$.status")
                .isEqualTo("BOOKED");
        assertFailsWith("SLOT_TAKEN", user("late", Role.PATIENT).post(APPOINTMENTS, booking(slot)));
    }

    @Test
    void aStartedSlotCannotBeBooked() {
        Long slot = openSlot(doctor, TODAY, "08:00", "08:30");

        assertFailsWith("SLOT_STARTED", patient.post(APPOINTMENTS, booking(slot)));
    }

    // #region race
    @Test
    void onlyOneOfTwoParallelBookingsSucceeds() throws Exception {
        Long slot = openSlot(doctor, TOMORROW, "09:00", "09:30");
        TestUser other = user("other", Role.PATIENT);
        CyclicBarrier start = new CyclicBarrier(2);

        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<MvcTestResult> a = pool.submit(() -> {
                start.await();
                return patient.post(APPOINTMENTS, booking(slot));
            });
            Future<MvcTestResult> b = pool.submit(() -> {
                start.await();
                return other.post(APPOINTMENTS, booking(slot));
            });

            assertThat(List.of(a.get().getResponse().getStatus(), b.get().getResponse().getStatus()))
                    .containsExactlyInAnyOrder(201, 409);
            MvcTestResult loser = a.get().getResponse().getStatus() == 409 ? a.get() : b.get();
            assertFailsWith("SLOT_TAKEN", loser);
        }
    }

    /** Skips the check in the service, so this always reaches the index, however the threads above were timed. */
    @Test
    void theIndexAloneKeepsASlotFromBeingBookedTwice() {
        Long slot = openSlot(doctor, TOMORROW, "09:00", "09:30");
        Long moving = book(patient, openSlot(doctor, TOMORROW, "10:00", "10:30"));
        book(user("other", Role.PATIENT), slot);

        assertThatThrownBy(
                        () -> jdbc.sql("UPDATE appointment SET slot_id = ? WHERE id = ?").params(slot, moving).update())
                .hasMessageContaining("uq_appointment_active_slot");
    }
    // #endregion race

    // #region ownership
    @Test
    void someoneElsesAppointmentLooksMissing() {
        Long id = book(patient, openSlot(doctor, TOMORROW, "09:00", "09:30"));
        TestUser stranger = user("stranger", Role.PATIENT);
        TestUser otherDoctor = user("otherdoctor", Role.DOCTOR);

        assertThat(stranger.get(APPOINTMENTS + "/" + id)).hasStatus(HttpStatus.NOT_FOUND);
        assertThat(stranger.post(APPOINTMENTS + "/" + id + "/cancel", "")).hasStatus(HttpStatus.NOT_FOUND);
        assertThat(otherDoctor.post(APPOINTMENTS + "/" + id + "/complete", result())).hasStatus(HttpStatus.NOT_FOUND);

        assertThat(patient.get(APPOINTMENTS + "/" + id)).hasStatusOk();
        assertThat(doctor.get(APPOINTMENTS + "/" + id)).hasStatusOk();
        assertThat(receptionist.get(APPOINTMENTS + "/" + id)).hasStatusOk();
    }
    // #endregion ownership

    @Test
    void theListShowsOnlyWhatTheUserMaySee() {
        book(patient, openSlot(doctor, TOMORROW, "09:00", "09:30"));
        book(user("other", Role.PATIENT), openSlot(user("otherdoctor", Role.DOCTOR), TOMORROW, "09:00", "09:30"));

        assertTotal(1, patient.get(APPOINTMENTS));
        assertTotal(1, doctor.get(APPOINTMENTS));
        assertTotal(2, receptionist.get(APPOINTMENTS));
    }

    @Test
    void daysAreCountedAtTheClinicNotInUtc() {
        // 07:00 at the clinic is still the day before in UTC.
        book(patient, openSlot(doctor, TOMORROW, "07:00", "07:30"));

        assertTotal(1, patient.get(APPOINTMENTS + "?from=" + TOMORROW + "&to=" + TOMORROW));
        assertTotal(0, patient.get(APPOINTMENTS + "?from=" + TODAY + "&to=" + TODAY));
        assertTotal(0, patient.get(APPOINTMENTS + "?status=CANCELLED"));
    }

    @Test
    void theListNeedsTheSameNumberOfQueriesForAnyPage() {
        for (int hour = 10; hour < 15; hour++) {
            book(user("p" + hour, Role.PATIENT), openSlot(doctor, TOMORROW, hour + ":00", hour + ":30"));
        }
        Statistics statistics = entityManagers.unwrap(SessionFactory.class).getStatistics();
        statistics.setStatisticsEnabled(true);
        statistics.clear();

        assertTotal(5, receptionist.get(APPOINTMENTS));

        assertThat(statistics.getPrepareStatementCount()).isLessThanOrEqualTo(2);
    }

    @Test
    void cancellingDependsOnTheTimeLeftAndTheRole() {
        Long slot = openSlot(doctor, TOMORROW, "09:00", "09:30");
        Long first = book(patient, slot);
        clock.set(at(TODAY, "20:00"));

        assertThat(patient.post(APPOINTMENTS + "/" + first + "/cancel", "")).hasStatusOk();
        Long second = book(patient, slot);

        clock.set(at(TODAY, "22:00"));
        assertFailsWith("CANCEL_TOO_LATE", patient.post(APPOINTMENTS + "/" + second + "/cancel", ""));
        assertThat(receptionist.post(APPOINTMENTS + "/" + second + "/cancel", "")).hasStatusOk();
    }

    @Test
    void onlyAReceptionistMovesAnAppointmentAndOnlyToAFreeSlot() {
        Long id = book(patient, openSlot(doctor, TOMORROW, "09:00", "09:30"));
        Long taken = openSlot(doctor, TOMORROW, "10:00", "10:30");
        book(user("other", Role.PATIENT), taken);
        Long free = openSlot(doctor, TOMORROW, "11:00", "11:30");

        assertThat(patient.post(APPOINTMENTS + "/" + id + "/move", move(free))).hasStatus(HttpStatus.FORBIDDEN);
        assertFailsWith("SLOT_TAKEN", receptionist.post(APPOINTMENTS + "/" + id + "/move", move(taken)));
        assertThat(receptionist.post(APPOINTMENTS + "/" + id + "/move", move(free)))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.slotId")
                .isEqualTo(free.intValue());
    }

    @Test
    void theDoctorRecordsTheResultOnceTheSlotStarted() {
        Long id = book(patient, openSlot(doctor, TOMORROW, "09:00", "09:30"));
        assertFailsWith("APPOINTMENT_NOT_STARTED", doctor.post(APPOINTMENTS + "/" + id + "/complete", result()));

        clock.set(at(TOMORROW, "09:10"));

        assertThat(doctor.post(APPOINTMENTS + "/" + id + "/complete", result()))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.status")
                .isEqualTo("COMPLETED");
        assertFailsWith("APPOINTMENT_CLOSED", receptionist.post(APPOINTMENTS + "/" + id + "/cancel", ""));
    }

    // #region version
    @Test
    void aStaleCopyCannotOverwriteANewerOne() {
        Long id = book(patient, openSlot(doctor, TOMORROW, "09:00", "09:30"));

        assertThatThrownBy(() -> transaction.executeWithoutResult(status -> {
                    Appointment stale = appointments.findById(id).orElseThrow();
                    jdbc.sql("UPDATE appointment SET version = version + 1").update();
                    stale.cancelByReceptionist();
                }))
                .isInstanceOf(ObjectOptimisticLockingFailureException.class);
    }
    // #endregion version

    private static void assertFailsWith(String code, MvcTestResult result) {
        assertThat(result)
                .hasStatus(HttpStatus.CONFLICT)
                .bodyJson()
                .extractingPath("$.code")
                .isEqualTo(code);
    }

    private static void assertTotal(int expected, MvcTestResult result) {
        assertThat(result).hasStatusOk().bodyJson().extractingPath("$.totalItems").isEqualTo(expected);
    }

    private static String booking(Long slotId) {
        return "{\"slotId\": %d, \"reason\": \"Đau đầu\"}".formatted(slotId);
    }

    private static String move(Long slotId) {
        return "{\"slotId\": %d}".formatted(slotId);
    }

    private static String result() {
        return "{\"resultNote\": \"Nghỉ ngơi, tái khám sau 7 ngày\"}";
    }
}
