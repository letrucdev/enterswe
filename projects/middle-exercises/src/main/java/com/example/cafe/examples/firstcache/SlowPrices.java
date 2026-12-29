package com.example.cafe.examples.firstcache;

import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.cache.annotation.Cacheable;

public class SlowPrices {

    final AtomicInteger questions = new AtomicInteger();

    // #region slow
    @Cacheable("slow")
    public long of(String drink) throws InterruptedException {
        return askDatabase();
    }

    @Cacheable(cacheNames = "slow-sync", sync = true)
    public long ofOneByOne(String drink) throws InterruptedException {
        return askDatabase();
    }
    // #endregion slow

    private long askDatabase() throws InterruptedException {
        questions.incrementAndGet();
        Thread.sleep(200);
        return 35_000;
    }

    int takeQuestions() {
        return questions.getAndSet(0);
    }
}
