package com.example.cafe.examples.schedule;

import java.util.concurrent.CountDownLatch;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

public class TickDemo {

    // #region bean
    public static class TeaTimer {
        private final CountDownLatch threeTimes = new CountDownLatch(3);

        @Scheduled(fixedRate = 200)
        public void remind() {
            if (threeTimes.getCount() > 0) {
                System.out.println("Time to brew tea");
                threeTimes.countDown();
            }
        }
    }
    // #endregion bean

    // #region main
    @EnableScheduling
    static class Config {
    }

    public static void main(String[] args) throws InterruptedException {
        try (var context = new AnnotationConfigApplicationContext(Config.class, TeaTimer.class)) {
            context.getBean(TeaTimer.class).threeTimes.await();
        }
    }
    // #endregion main
}
