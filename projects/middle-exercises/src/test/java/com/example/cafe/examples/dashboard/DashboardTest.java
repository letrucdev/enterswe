package com.example.cafe.examples.dashboard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutionException;
import org.junit.jupiter.api.Test;

class DashboardTest {

    // #region slowest
    @Test
    void thePageTakesAsLongAsTheSlowestQuestion() throws Exception {
        Dashboard dashboard = new Dashboard(slow(400, 5_000_000L), slow(400, 12), slow(400, "Rain"));
        long start = System.nanoTime();

        Dashboard.Summary summary = dashboard.load();

        assertThat(summary).isEqualTo(new Dashboard.Summary(5_000_000, 12, "Rain"));
        assertThat(Duration.ofNanos(System.nanoTime() - start)).isLessThan(Duration.ofMillis(1000));
    }
    // #endregion slowest

    @Test
    void anErrorReachesTheCaller() {
        Dashboard dashboard = new Dashboard(slow(1, 1L), slow(1, 1), () -> {
            throw new IllegalStateException("no weather");
        });

        assertThatThrownBy(dashboard::load).isInstanceOf(ExecutionException.class).hasMessageContaining("no weather");
    }

    private static <T> Callable<T> slow(long millis, T answer) {
        return () -> {
            Thread.sleep(millis);
            return answer;
        };
    }
}
