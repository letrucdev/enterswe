package com.example.cafe.examples.basics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import java.time.Duration;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ShiftBoardTest {

    private static final LocalTime SEVEN = LocalTime.of(7, 0);
    private static final LocalTime NOON = LocalTime.NOON;

    private final ShiftBoard board = new ShiftBoard(List.of(
            new Shift("A", Role.BARISTA, SEVEN, NOON),
            new Shift("B", Role.BARISTA, NOON, LocalTime.of(18, 0)),
            new Shift("C", Role.CASHIER, SEVEN, LocalTime.of(15, 0))));

    @Test
    void endOfShiftIsExclusive() {
        assertThat(board.workingAt(NOON)).containsExactly("B", "C");
    }

    @Test
    void summarisesShifts() {
        assertThat(board.headCount()).isEqualTo(Map.of(Role.BARISTA, 2L, Role.CASHIER, 1L));
        assertThat(board.totalHours()).isEqualTo(Duration.ofHours(19));
        assertThat(board.findByEmployee("D")).isEmpty();
    }

    @Test
    void rejectsShiftThatEndsBeforeItStarts() {
        assertThatIllegalArgumentException().isThrownBy(() -> new Shift("A", Role.BARISTA, NOON, SEVEN));
    }
}
