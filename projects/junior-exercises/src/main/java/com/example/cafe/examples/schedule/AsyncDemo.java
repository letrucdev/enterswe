package com.example.cafe.examples.schedule;

import java.util.concurrent.CompletableFuture;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.EnableAsync;

public class AsyncDemo {

    // #region bean
    public static class SmsSender {
        @Async
        public CompletableFuture<String> send() throws InterruptedException {
            Thread.sleep(200);
            return CompletableFuture.completedFuture("Message sent on thread " + Thread.currentThread().getName());
        }
    }
    // #endregion bean

    // #region main
    @EnableAsync
    static class Config {
    }

    public static void main(String[] args) throws InterruptedException {
        try (var context = new AnnotationConfigApplicationContext(Config.class, SmsSender.class)) {
            CompletableFuture<String> result = context.getBean(SmsSender.class).send();
            System.out.println("Replying to the customer on thread " + Thread.currentThread().getName());
            System.out.println(result.join());
        }
    }
    // #endregion main
}
