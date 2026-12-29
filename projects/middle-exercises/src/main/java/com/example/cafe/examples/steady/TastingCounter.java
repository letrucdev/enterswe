package com.example.cafe.examples.steady;

import java.time.Duration;
import org.springframework.data.redis.core.StringRedisTemplate;

/** Counts free tastings. All servers ask the same Redis, so they share one number. */
class TastingCounter {

    private final StringRedisTemplate redis;

    TastingCounter(StringRedisTemplate redis) {
        this.redis = redis;
    }

    // #region count
    long taste(String member) {
        String key = "tasting:" + member;
        redis.opsForValue().setIfAbsent(key, "0", Duration.ofMinutes(10));
        return redis.opsForValue().increment(key);
    }
    // #endregion count
}
