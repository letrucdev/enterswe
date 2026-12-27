package com.example.cafe.promo;

import java.time.Clock;
import java.time.Duration;
import java.util.Optional;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
class RequestLimit {

    private static final int MAX_REQUESTS = 5;
    private static final Duration WINDOW = Duration.ofMinutes(1);

    private final StringRedisTemplate redis;
    private final Clock clock;

    RequestLimit(StringRedisTemplate redis, Clock clock) {
        this.redis = redis;
        this.clock = clock;
    }

    // #region limit
    /** Counts in Redis, so all servers share one number. Returns how long to wait, or nothing when allowed. */
    Optional<Duration> check(String client) {
        long now = clock.millis();
        long window = now / WINDOW.toMillis();
        String key = "limit:promo:" + client + ":" + window;
        // Created with its expiry in one command. A counter without one would stay forever.
        redis.opsForValue().setIfAbsent(key, "0", WINDOW.multipliedBy(2));
        long count = redis.opsForValue().increment(key);
        return count <= MAX_REQUESTS
                ? Optional.empty()
                : Optional.of(Duration.ofMillis((window + 1) * WINDOW.toMillis() - now));
    }
    // #endregion limit
}
