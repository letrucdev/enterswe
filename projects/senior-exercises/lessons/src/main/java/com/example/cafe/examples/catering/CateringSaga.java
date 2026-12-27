package com.example.cafe.examples.catering;

import com.example.cafe.examples.catering.CateringState.Answer;
import com.example.cafe.examples.catering.CateringState.Command;
import com.example.cafe.examples.catering.CateringState.Step;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class CateringSaga {

    static final Duration LIMIT = Duration.ofMinutes(2);

    private static final int BATCH = 100;

    private final JdbcClient jdbc;
    private final Clock clock;

    CateringSaga(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    @Transactional
    long start() {
        long id = jdbc.sql("INSERT INTO catering (state, deadline_at) VALUES (?, ?) RETURNING id")
                .params(CateringState.RESERVING_KITCHEN.name(), deadline())
                .query(Long.class)
                .single();
        send(id, Command.RESERVE_KITCHEN);
        return id;
    }

    // #region on
    /** The new state and the next command are stored together. A crash between two steps loses nothing. */
    @Transactional
    void on(long id, Answer answer) {
        CateringState state = jdbc.sql("SELECT state FROM catering WHERE id = ? FOR UPDATE")
                .param(id)
                .query(CateringState.class)
                .single();
        Step step = state.on(answer);
        if (step == null) {
            return;
        }
        jdbc.sql("UPDATE catering SET state = ?, deadline_at = ? WHERE id = ?")
                .params(step.next().name(), step.next().limited ? deadline() : null, id)
                .update();
        if (step.command() != null) {
            send(id, step.command());
        }
    }
    // #endregion on

    /** Silence is an answer too. */
    List<Long> overdue() {
        return jdbc.sql("SELECT id FROM catering WHERE deadline_at < ? ORDER BY deadline_at LIMIT ?")
                .params(Timestamp.from(clock.instant()), BATCH)
                .query(Long.class)
                .list();
    }

    private void send(long id, Command command) {
        jdbc.sql("INSERT INTO catering_command (catering_id, command) VALUES (?, ?)")
                .params(id, command.name())
                .update();
    }

    private Timestamp deadline() {
        return Timestamp.from(clock.instant().plus(LIMIT));
    }
}
