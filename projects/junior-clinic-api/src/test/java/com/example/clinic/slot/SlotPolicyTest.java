package com.example.clinic.slot;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneId;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class SlotPolicyTest {

    private final SlotPolicy policy = new SlotPolicy(
            LocalTime.of(7, 0), LocalTime.of(19, 0), Duration.ofMinutes(15), Duration.ofMinutes(60));

    /** 08:00 on 1 March at the clinic. */
    private final Clock clock = Clock.fixed(Instant.parse("2027-03-01T01:00:00Z"), ZoneId.of("Asia/Ho_Chi_Minh"));

    @ParameterizedTest(name = "{0} - {1}: {2} ({3})")
    @CsvSource({
        "2027-03-02T00:00:00Z, 2027-03-02T00:30:00Z, true,  07:00 at the clinic",
        "2027-03-01T23:30:00Z, 2027-03-02T00:00:00Z, false, 06:30 at the clinic",
        "2027-03-02T11:30:00Z, 2027-03-02T12:00:00Z, true,  ends at closing time",
        "2027-03-02T11:45:00Z, 2027-03-02T12:15:00Z, false, ends after closing time",
        "2027-03-02T02:00:00Z, 2027-03-02T02:14:00Z, false, too short",
        "2027-03-02T02:00:00Z, 2027-03-02T03:01:00Z, false, too long",
        "2027-03-02T03:00:00Z, 2027-03-02T02:00:00Z, false, ends before it starts",
        "2027-03-01T01:00:00Z, 2027-03-01T01:30:00Z, false, starts right now"
    })
    void allowsOnlyFutureSlotsWithinOpeningHours(Instant start, Instant end, boolean allowed, String why) {
        assertThat(policy.allows(start, end, clock)).as(why).isEqualTo(allowed);
    }
}
