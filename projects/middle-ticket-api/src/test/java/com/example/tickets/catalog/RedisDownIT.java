package com.example.tickets.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.tickets.IntegrationTest;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceClientConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.http.HttpMethod;

@Import(RedisDownIT.NoRedis.class)
class RedisDownIT extends IntegrationTest {

    @Override
    protected void clearCaches() {
        // There is no cache to clear.
    }

    @Test
    void theEventPageStillAnswers() {
        long ticketType = publishEvent("Music night", "Hanoi", 10);

        assertThat(get("/api/v1/events/1", null)).bodyJson().extractingPath("$.venue").isEqualTo("Hanoi");
        assertThat(get("/api/v1/events/1/availability", null))
                .bodyJson().extractingPath("$.ticketTypes[0].available").isEqualTo(10);
        assertThat(order("an", ticketType, 1)).hasStatus(201);
    }

    @Test
    void anEventCanStillBeEdited() {
        publishEvent("Music night", "Hanoi", 10);

        assertThat(call(HttpMethod.PUT, "/api/v1/my-events/1", organizer(),
                "{\"name\": \"Music night\", \"venue\": \"Da Nang\"}")).hasStatusOk();
        assertThat(get("/api/v1/events/1", null)).bodyJson().extractingPath("$.venue").isEqualTo("Da Nang");
    }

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
