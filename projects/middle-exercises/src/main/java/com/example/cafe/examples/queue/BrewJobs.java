package com.example.cafe.examples.queue;

import java.time.Duration;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class BrewJobs {

    private static final Duration LEASE = Duration.ofMinutes(5);

    private final JdbcClient jdbc;

    BrewJobs(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region claim
    /** Takes the oldest free job. A job whose worker died becomes free again when its lease ends. */
    Optional<Job> claim() {
        return jdbc.sql("""
                UPDATE brew_job
                SET status = 'BREWING', leased_until = now() + make_interval(secs => ?)
                WHERE id = (
                    SELECT id
                    FROM brew_job
                    WHERE status = 'WAITING' OR (status = 'BREWING' AND leased_until < now())
                    ORDER BY id
                    LIMIT 1
                    FOR UPDATE SKIP LOCKED)
                RETURNING id, drink
                """).param(LEASE.toSeconds()).query(Job.class).optional();
    }
    // #endregion claim

    void finish(long id) {
        jdbc.sql("UPDATE brew_job SET status = 'DONE', leased_until = NULL WHERE id = ?").param(id).update();
    }

    record Job(long id, String drink) {
    }
}
