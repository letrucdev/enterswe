package com.example.cafe.workshop;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.workshop.WorkshopState.Answer;
import com.example.cafe.workshop.WorkshopState.Command;
import com.example.cafe.workshop.WorkshopState.Step;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class WorkshopStateTest {

    private static final int LONGEST = 7;

    // #region everypath
    /** Tries every sequence of answers instead of the few somebody thought of. */
    @Test
    void noPathEndsHalfDone() {
        List<List<Command>> booked = new ArrayList<>();
        List<List<Command>> rejected = new ArrayList<>();
        walk(WorkshopState.HOLDING_SEAT, List.of(Command.HOLD_SEAT), booked, rejected);

        assertThat(booked).isNotEmpty().allSatisfy(commands -> assertThat(commands)
                .contains(Command.CHARGE, Command.SEND_BOX)
                .doesNotContain(Command.REFUND, Command.RELEASE_SEAT));
        assertThat(rejected).isNotEmpty().allSatisfy(commands -> assertThat(commands)
                .doesNotContain(Command.SEND_BOX));
        assertThat(rejected)
                .filteredOn(commands -> commands.size() > 1)
                .allSatisfy(commands -> assertThat(commands).endsWith(Command.RELEASE_SEAT));
    }

    private static void walk(
            WorkshopState state, List<Command> sent, List<List<Command>> booked, List<List<Command>> rejected) {
        if (state == WorkshopState.BOOKED) {
            booked.add(sent);
        } else if (state == WorkshopState.REJECTED) {
            rejected.add(sent);
        } else if (sent.size() < LONGEST) {
            for (Answer answer : Answer.values()) {
                Step step = state.on(answer);
                if (step != null) {
                    List<Command> next = new ArrayList<>(sent);
                    if (step.command() != null) {
                        next.add(step.command());
                    }
                    walk(step.next(), next, booked, rejected);
                }
            }
        }
    }
    // #endregion everypath

    @Test
    void silenceAfterAChargeMeansARefund() {
        assertThat(WorkshopState.CHARGING.on(Answer.TIMEOUT).command()).isEqualTo(Command.REFUND);
        assertThat(WorkshopState.REFUNDING.on(Answer.CHARGED)).isNull();
    }
}
