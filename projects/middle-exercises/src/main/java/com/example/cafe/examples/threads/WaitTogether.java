package com.example.cafe.examples.threads;

import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

class WaitTogether {

    // #region together
    public static void main(String[] args) throws InterruptedException, ExecutionException {
        long start = System.currentTimeMillis();
        try (ExecutorService threads = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<String> coffee = threads.submit(() -> make("Coffee"));
            Future<String> cake = threads.submit(() -> make("Cake"));
            System.out.println(coffee.get() + " and " + cake.get());
        }
        System.out.println(System.currentTimeMillis() - start + " ms");
    }

    private static String make(String item) throws InterruptedException {
        Thread.sleep(300);
        return item;
    }
    // #endregion together
}
