package com.example.cafe.examples.threads;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Semaphore;

class TwoOvens {

    private static final long START = System.currentTimeMillis();

    // #region ovens
    private static final Semaphore OVENS = new Semaphore(2);

    public static void main(String[] args) {
        try (ExecutorService threads = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int cake = 1; cake <= 4; cake++) {
                threads.submit(() -> bake());
            }
        }
    }

    private static Void bake() throws InterruptedException {
        OVENS.acquire();
        try {
            Thread.sleep(300);
            System.out.println("One cake done after " + (System.currentTimeMillis() - START) + " ms");
        } finally {
            OVENS.release();
        }
        return null;
    }
    // #endregion ovens
}
