package com.example.cafe.hours;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;

class HoursIT extends IntegrationTest {

    private static final BranchHours HOURS = new BranchHours("q1", LocalTime.of(7, 0), LocalTime.of(22, 30));

    @Autowired
    private HoursService service;

    @Autowired
    private StringRedisTemplate redis;

    // #region missing
    @Test
    void aMissingBranchIsRememberedForAShortTime() {
        assertThat(service.find("q1")).isEmpty();
        assertThat(redis.getExpire("hours::q1")).isBetween(1L, 30L);

        // Added behind the back of the cache, so the answer proves where it came from.
        jdbc.sql("INSERT INTO branch_hours VALUES ('q1', '07:00', '22:30')").update();
        assertThat(service.find("q1")).isEmpty();
    }

    @Test
    void savingMakesTheBranchVisibleAtOnce() {
        assertThat(service.find("q1")).isEmpty();

        service.save(HOURS);

        assertThat(service.find("q1")).contains(HOURS);
        assertThat(service.find("q1")).contains(HOURS);
        assertThat(redis.getExpire("hours::q1")).isGreaterThan(3000);
    }
    // #endregion missing
}
