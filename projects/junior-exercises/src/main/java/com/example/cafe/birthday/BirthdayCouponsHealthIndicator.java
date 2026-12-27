package com.example.cafe.birthday;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.stereotype.Component;

@Component
public class BirthdayCouponsHealthIndicator implements HealthIndicator {

    /** The job runs once a day. One extra hour allows for a late start. */
    private static final Duration LONGEST_GAP = Duration.ofHours(25);

    private final BirthdayCoupons coupons;
    private final Clock clock;

    public BirthdayCouponsHealthIndicator(BirthdayCoupons coupons, Clock clock) {
        this.coupons = coupons;
        this.clock = clock;
    }

    @Override
    public Health health() {
        Instant lastRun = coupons.lastRun();
        boolean late = lastRun.plus(LONGEST_GAP).isBefore(clock.instant());
        return (late ? Health.down() : Health.up()).withDetail("lastRun", lastRun).build();
    }
}
