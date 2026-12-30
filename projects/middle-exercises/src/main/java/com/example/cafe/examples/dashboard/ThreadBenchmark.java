package com.example.cafe.examples.dashboard;

import java.time.Duration;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;

/** Run main() and compare. Tasks that wait gain a lot. Tasks that compute gain nothing. */
class ThreadBenchmark {

    private static final int POOL = 200;

    // #region benchmark
    public static void main(String[] args) {
        Runnable waits = ThreadBenchmark::waitForDatabase;
        Runnable computes = ThreadBenchmark::compute;
        run("warm-up", 1000, computes, Executors.newFixedThreadPool(POOL));

        run("10,000 tasks that wait 100 ms, pool of 200", 10_000, waits, Executors.newFixedThreadPool(POOL));
        run("10,000 tasks that wait 100 ms, virtual", 10_000, waits, Executors.newVirtualThreadPerTaskExecutor());
        run("2,000 tasks that compute, pool of 200", 2_000, computes, Executors.newFixedThreadPool(POOL));
        run("2,000 tasks that compute, virtual", 2_000, computes, Executors.newVirtualThreadPerTaskExecutor());
    }

    private static void run(String name, int tasks, Runnable task, ExecutorService threads) {
        long start = System.nanoTime();
        try (threads) {
            IntStream.range(0, tasks).forEach(i -> threads.submit(task));
        }
        System.out.printf("%-45s %6d ms%n", name, Duration.ofNanos(System.nanoTime() - start).toMillis());
    }
    // #endregion benchmark

    private static void waitForDatabase() {
        try {
            Thread.sleep(100);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    private static void compute() {
        double sum = 0;
        for (int i = 1; i < 2_000_000; i++) {
            sum += Math.sqrt(i) / i;
        }
        if (sum < 0) {
            throw new IllegalStateException();
        }
    }
}
