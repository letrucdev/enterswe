package com.example.cafe.pricecheck;

import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.Semaphore;
import java.util.function.ToLongFunction;

class PriceCheck {

    private final ToLongFunction<String> priceOf;
    private final Semaphore permits;

    PriceCheck(ToLongFunction<String> priceOf, int maxParallel) {
        this.priceOf = priceOf;
        this.permits = new Semaphore(maxParallel);
    }

    // #region lowest
    /** Threads are cheap, the suppliers are not. The semaphore protects them, not a small thread pool. */
    long lowest(List<String> suppliers) throws InterruptedException, ExecutionException {
        try (ExecutorService threads = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<Long>> prices = suppliers.stream().map(name -> threads.submit(() -> ask(name))).toList();
            long lowest = Long.MAX_VALUE;
            for (Future<Long> price : prices) {
                lowest = Math.min(lowest, price.get());
            }
            return lowest;
        }
    }

    private long ask(String supplier) throws InterruptedException {
        permits.acquire();
        try {
            return priceOf.applyAsLong(supplier);
        } finally {
            permits.release();
        }
    }
    // #endregion lowest
}
