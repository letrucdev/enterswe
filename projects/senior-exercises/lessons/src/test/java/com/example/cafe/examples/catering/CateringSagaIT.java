package com.example.cafe.examples.catering;

import static com.example.cafe.examples.catering.CateringState.Answer.DEPOSIT_RETURNED;
import static com.example.cafe.examples.catering.CateringState.Answer.DEPOSIT_TAKEN;
import static com.example.cafe.examples.catering.CateringState.Answer.KITCHEN_RELEASED;
import static com.example.cafe.examples.catering.CateringState.Answer.KITCHEN_RESERVED;
import static com.example.cafe.examples.catering.CateringState.Answer.NO_VAN;
import static com.example.cafe.examples.catering.CateringState.Answer.TIMEOUT;
import static com.example.cafe.examples.catering.CateringState.Answer.VAN_BOOKED;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.catering.CateringState.Answer;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class CateringSagaIT extends IntegrationTest {

    @Autowired
    private CateringSaga saga;

    @Test
    void everyStepStartsTheNext() {
        long id = after(KITCHEN_RESERVED, DEPOSIT_TAKEN, VAN_BOOKED);

        assertThat(state(id)).isEqualTo("CONFIRMED");
        assertThat(commands(id)).containsExactly("RESERVE_KITCHEN", "TAKE_DEPOSIT", "BOOK_VAN");
    }

    // #region compensate
    @Test
    void withoutAVanEverythingIsUndoneInReverse() {
        long id = after(KITCHEN_RESERVED, DEPOSIT_TAKEN, NO_VAN, DEPOSIT_RETURNED, KITCHEN_RELEASED);

        assertThat(state(id)).isEqualTo("REJECTED");
        assertThat(commands(id)).containsExactly(
                "RESERVE_KITCHEN", "TAKE_DEPOSIT", "BOOK_VAN", "RETURN_DEPOSIT", "RELEASE_KITCHEN");
    }

    @Test
    void aRepeatedAnswerDoesNotTakeTheDepositTwice() {
        long id = after(KITCHEN_RESERVED, KITCHEN_RESERVED);

        assertThat(commands(id)).containsExactly("RESERVE_KITCHEN", "TAKE_DEPOSIT");
    }

    @Test
    void anAnswerAfterTheTimeoutIsTooLate() {
        long id = after(KITCHEN_RESERVED, TIMEOUT, DEPOSIT_TAKEN);

        assertThat(state(id)).isEqualTo("RETURNING_DEPOSIT");
        assertThat(commands(id)).endsWith("RETURN_DEPOSIT").doesNotContain("BOOK_VAN");
    }
    // #endregion compensate

    @Test
    void onlyTheWayForwardHasADeadline() {
        long waiting = after(KITCHEN_RESERVED);
        long goingBack = after(KITCHEN_RESERVED, TIMEOUT);
        jdbc.sql("UPDATE catering SET deadline_at = deadline_at - INTERVAL '3 minutes'").update();

        assertThat(saga.overdue()).containsExactly(waiting).doesNotContain(goingBack);
    }

    private long after(Answer... answers) {
        long id = saga.start();
        for (Answer answer : answers) {
            saga.on(id, answer);
        }
        return id;
    }

    private String state(long id) {
        return jdbc.sql("SELECT state FROM catering WHERE id = ?").param(id).query(String.class).single();
    }

    private List<String> commands(long id) {
        return jdbc.sql("SELECT command FROM catering_command WHERE catering_id = ? ORDER BY id")
                .param(id)
                .query(String.class)
                .list();
    }
}
