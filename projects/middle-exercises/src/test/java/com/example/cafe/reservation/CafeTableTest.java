package com.example.cafe.reservation;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class CafeTableTest {

    private final CafeTable table = new CafeTable(4);

    // #region overlap
    @ParameterizedTest
    @CsvSource({"08:30,09:30", "09:30,10:30", "09:15,09:45", "08:00,11:00", "09:00,10:00"})
    void overlappingReservationsAreRefused(String from, String to) {
        table.reserve("An", 2, window("09:00", "10:00"));

        assertThatIllegalStateException().isThrownBy(() -> table.reserve("Bình", 2, window(from, to)));
    }

    @ParameterizedTest
    @CsvSource({"08:00,09:00", "10:00,11:00"})
    void neighboursAreFine(String from, String to) {
        table.reserve("An", 2, window("09:00", "10:00"));

        assertThatCode(() -> table.reserve("Bình", 2, window(from, to))).doesNotThrowAnyException();
    }
    // #endregion overlap

    @Test
    void theGroupMustFit() {
        assertThatIllegalStateException().isThrownBy(() -> table.reserve("An", 5, window("09:00", "10:00")));
        assertThatIllegalArgumentException().isThrownBy(() -> window("10:00", "10:00"));
    }

    static TimeWindow window(String from, String to) {
        return new TimeWindow(
                Instant.parse("2027-03-01T" + from + ":00Z"), Instant.parse("2027-03-01T" + to + ":00Z"));
    }
}
