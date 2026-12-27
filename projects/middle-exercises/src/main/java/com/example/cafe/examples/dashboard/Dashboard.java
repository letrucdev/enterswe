package com.example.cafe.examples.dashboard;

import java.util.concurrent.Callable;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** Three slow questions for one page. */
class Dashboard {

    private final Callable<Long> revenue;
    private final Callable<Integer> guests;
    private final Callable<String> weather;

    Dashboard(Callable<Long> revenue, Callable<Integer> guests, Callable<String> weather) {
        this.revenue = revenue;
        this.guests = guests;
        this.weather = weather;
    }

    // #region load
    /** All three wait at the same time, so the page takes as long as the slowest one. */
    Summary load() throws InterruptedException, ExecutionException {
        // One new thread for each task. Closing the executor waits for all of them.
        try (ExecutorService threads = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<Long> revenueToday = threads.submit(revenue);
            Future<Integer> guestsNow = threads.submit(guests);
            Future<String> weatherNow = threads.submit(weather);
            return new Summary(revenueToday.get(), guestsNow.get(), weatherNow.get());
        }
    }
    // #endregion load

    record Summary(long revenue, int guests, String weather) {
    }
}
