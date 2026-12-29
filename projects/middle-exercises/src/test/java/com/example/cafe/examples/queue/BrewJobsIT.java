package com.example.cafe.examples.queue;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.queue.BrewJobs.Job;
import java.time.Duration;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class BrewJobsIT extends IntegrationTest {

    @Autowired
    private BrewJobs jobs;

    @BeforeEach
    void addJobs() {
        jdbc.sql("INSERT INTO brew_job (drink) VALUES ('White coffee'), ('Peach tea')").update();
    }

    // #region skip
    @Test
    void aSecondWorkerTakesTheNextJobWithoutWaiting() {
        transaction.executeWithoutResult(status -> {
            assertThat(jobs.claim()).contains(new Job(1, "White coffee"));
            // The first claim is not committed yet.
            assertThat(CompletableFuture.supplyAsync(jobs::claim))
                    .succeedsWithin(Duration.ofSeconds(5))
                    .satisfies(job -> assertThat(job).contains(new Job(2, "Peach tea")));
        });

        assertThat(jobs.claim()).isEmpty();
    }
    // #endregion skip

    @Test
    void aJobReturnsWhenItsWorkerDies() {
        jobs.claim();
        jobs.claim().ifPresent(job -> jobs.finish(job.id()));
        jdbc.sql("UPDATE brew_job SET leased_until = now() - interval '1 second' WHERE leased_until IS NOT NULL").update();

        assertThat(jobs.claim()).contains(new Job(1, "White coffee"));
        assertThat(jobs.claim()).isEmpty();
    }
}
