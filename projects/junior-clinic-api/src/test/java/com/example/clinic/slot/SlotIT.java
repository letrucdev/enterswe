package com.example.clinic.slot;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.clinic.IntegrationTest;
import com.example.clinic.account.Role;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class SlotIT extends IntegrationTest {

    @Test
    void aPatientCannotOpenASlot() {
        assertThat(user("patient", Role.PATIENT).post("/api/v1/slots", slot("09:00", "09:30")))
                .hasStatus(HttpStatus.FORBIDDEN);
    }

    // #region overlap
    @Test
    void slotsOfOneDoctorDoNotOverlap() {
        TestUser doctor = user("doctor", Role.DOCTOR);
        assertThat(doctor.post("/api/v1/slots", slot("09:00", "09:30"))).hasStatus(HttpStatus.CREATED);

        assertThat(doctor.post("/api/v1/slots", slot("09:15", "09:45")))
                .hasStatus(HttpStatus.CONFLICT)
                .bodyJson()
                .extractingPath("$.code")
                .isEqualTo("SLOT_OVERLAP");
        assertThat(doctor.post("/api/v1/slots", slot("09:30", "10:00"))).hasStatus(HttpStatus.CREATED);
        assertThat(user("other", Role.DOCTOR).post("/api/v1/slots", slot("09:15", "09:45")))
                .hasStatus(HttpStatus.CREATED);
    }
    // #endregion overlap

    @Test
    void aSlotOutsideOpeningHoursIsRejected() {
        assertThat(user("doctor", Role.DOCTOR).post("/api/v1/slots", slot("19:00", "19:30")))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .extractingPath("$.code")
                .isEqualTo("SLOT_TIME_INVALID");
    }

    @Test
    void onlyFreeSlotsOfTheDayAreListed() {
        TestUser doctor = user("doctor", Role.DOCTOR);
        TestUser patient = user("patient", Role.PATIENT);
        Long free = openSlot(doctor, TOMORROW, "07:00", "07:30");
        book(patient, openSlot(doctor, TOMORROW, "08:00", "08:30"));
        openSlot(doctor, TOMORROW.plusDays(1), "07:00", "07:30");

        assertThat(patient.get("/api/v1/slots?doctorId=" + doctor.id() + "&date=" + TOMORROW))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$[*].id")
                .asArray()
                .containsExactly(free.intValue());
    }

    @Test
    void aDoctorDeletesOnlyTheirOwnUnusedSlots() {
        TestUser doctor = user("doctor", Role.DOCTOR);
        Long unused = openSlot(doctor, TOMORROW, "09:00", "09:30");
        Long cancelled = openSlot(doctor, TOMORROW, "10:00", "10:30");
        book(user("patient", Role.PATIENT), cancelled);
        jdbc.sql("UPDATE appointment SET status = 'CANCELLED'").update();

        assertThat(user("other", Role.DOCTOR).delete("/api/v1/slots/" + unused)).hasStatus(HttpStatus.NOT_FOUND);
        assertThat(doctor.delete("/api/v1/slots/" + unused)).hasStatus(HttpStatus.NO_CONTENT);
        assertThat(doctor.delete("/api/v1/slots/" + cancelled))
                .hasStatus(HttpStatus.CONFLICT)
                .bodyJson()
                .extractingPath("$.code")
                .isEqualTo("SLOT_IN_USE");
    }

    private static String slot(String from, String to) {
        return "{\"startsAt\": \"%s\", \"endsAt\": \"%s\"}".formatted(at(TOMORROW, from), at(TOMORROW, to));
    }
}
