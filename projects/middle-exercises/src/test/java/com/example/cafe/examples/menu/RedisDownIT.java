package com.example.cafe.examples.menu;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceClientConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;

@Import(RedisDownIT.NoRedis.class)
class RedisDownIT extends IntegrationTest {

    @Autowired
    private MenuService menu;

    @Override
    protected void clearCaches() {
        // There is no cache to clear.
    }

    // #region down
    @Test
    void withoutRedisEveryReadGoesToTheDatabase() {
        jdbc.sql("INSERT INTO drink (name, price) VALUES ('White coffee', 35000)").update();

        assertThat(menu.get(1L).price()).isEqualTo(35_000);
        menu.changePrice(1L, 39_000);
        assertThat(menu.get(1L).price()).isEqualTo(39_000);
    }
    // #endregion down

    @TestConfiguration(proxyBeanMethods = false)
    static class NoRedis {

        private static final int NOBODY_LISTENS = 1;

        @Bean
        @Primary
        LettuceConnectionFactory deadRedis() {
            return new LettuceConnectionFactory(
                    new RedisStandaloneConfiguration("localhost", NOBODY_LISTENS),
                    LettuceClientConfiguration.builder().commandTimeout(Duration.ofMillis(200)).build());
        }
    }
}
