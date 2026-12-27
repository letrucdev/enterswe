package com.example.library.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class LoanTest {

    private static final Instant BORROWED = Instant.parse("2026-01-01T02:00:00Z");
    private static final Duration PERIOD = Duration.ofDays(14);

    private final Loan loan = new Loan(
            new Book("9780134685991", "Effective Java", "Joshua Bloch", 1),
            new Member("Bạn đọc A", "a@example.com"),
            BORROWED,
            PERIOD);

    @Test
    void dueDateIsBorrowDatePlusPeriod() {
        assertThat(loan.getDueAt()).isEqualTo(Instant.parse("2026-01-15T02:00:00Z"));
    }

    @Test
    void isOverdueOnlyAfterTheDueInstant() {
        assertThat(loan.isOverdue(loan.getDueAt())).isFalse();
        assertThat(loan.isOverdue(loan.getDueAt().plusSeconds(1))).isTrue();
    }

    @Test
    void returnedLoanIsNeverOverdue() {
        loan.returnAt(BORROWED.plusSeconds(60));

        assertThat(loan.isOverdue(loan.getDueAt().plus(PERIOD))).isFalse();
    }

    @Test
    void cannotBeReturnedTwice() {
        loan.returnAt(BORROWED.plusSeconds(60));

        assertThatIllegalStateException().isThrownBy(() -> loan.returnAt(BORROWED.plusSeconds(120)));
    }
}
