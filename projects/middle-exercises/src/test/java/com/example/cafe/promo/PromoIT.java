package com.example.cafe.promo;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.test.context.bean.override.convention.TestBean;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

class PromoIT extends IntegrationTest {

    private static Instant now = Instant.parse("2027-03-01T03:00:15Z");

    @TestBean
    private Clock clock;

    @Autowired
    private StringRedisTemplate redis;

    private final String member = UUID.randomUUID().toString();

    // #region limit
    @Test
    void theSixthAttemptHasToWait() {
        now = Instant.parse("2027-03-01T03:00:15Z");
        for (int i = 0; i < 5; i++) {
            assertThat(redeem(member, "WRONG" + i)).hasStatusOk();
        }

        assertThat(redeem(member, "COFFEE2027")).hasStatus(429).hasHeader("Retry-After", "45");
        now = Instant.parse("2027-03-01T03:00:15.800Z");
        assertThat(redeem(member, "COFFEE2027")).hasStatus(429).hasHeader("Retry-After", "45");
        assertThat(redeem("someone else", "COFFEE2027")).hasStatusOk().bodyText().isEqualTo("true");

        now = Instant.parse("2027-03-01T03:01:00Z");
        assertThat(redeem(member, "COFFEE2027")).hasStatusOk();
    }
    // #endregion limit

    @Test
    void everyCounterDisappearsByItself() {
        redeem(member, "WRONG");

        assertThat(redis.keys("limit:promo:*")).isNotEmpty()
                .allSatisfy(key -> assertThat(redis.getExpire(key)).isPositive());
    }

    private MvcTestResult redeem(String client, String code) {
        return mvc.post().uri("/promos/{code}", code).header("Member-Id", client).exchange();
    }

    static Clock clock() {
        return new Clock() {
            @Override
            public Instant instant() {
                return now;
            }

            @Override
            public ZoneOffset getZone() {
                return ZoneOffset.UTC;
            }

            @Override
            public Clock withZone(java.time.ZoneId zone) {
                return this;
            }
        };
    }
}
