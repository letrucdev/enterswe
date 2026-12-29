package com.example.cafe.examples.steady;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;

class TastingCounterIT extends IntegrationTest {

    @Autowired
    private StringRedisTemplate redis;

    // #region servers
    @Test
    void twoServersShareOneNumber() {
        String member = UUID.randomUUID().toString();
        TastingCounter serverA = new TastingCounter(redis);
        TastingCounter serverB = new TastingCounter(redis);

        assertThat(serverA.taste(member)).isEqualTo(1);
        assertThat(serverB.taste(member)).isEqualTo(2);
        assertThat(redis.getExpire("tasting:" + member)).isPositive();
    }
    // #endregion servers
}
