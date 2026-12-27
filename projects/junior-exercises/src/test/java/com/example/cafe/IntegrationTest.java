package com.example.cafe;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@Import({TestcontainersConfiguration.class, IntegrationTest.TestClock.class})
public abstract class IntegrationTest {

    private static final ZoneId CAFE_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    protected static final Instant NOW = at("2027-03-01T08:00");

    @Autowired
    protected MockMvcTester mvc;

    @Autowired
    protected JdbcClient jdbc;

    @Autowired
    protected MutableClock clock;

    @BeforeEach
    void reset() {
        jdbc.sql("""
                TRUNCATE gift_card, top_up, revoked_token, review, bean_lot, menu_item, drink, tag, drink_tag,
                         sale, sale_line, customer, birthday_coupon RESTART IDENTITY
                """).update();
        clock.set(NOW);
    }

    /** Wall-clock time at the cafe. */
    protected static Instant at(String localDateTime) {
        return LocalDateTime.parse(localDateTime).atZone(CAFE_ZONE).toInstant();
    }

    protected Long insertSale(String localDateTime, String status, long total) {
        return jdbc.sql("""
                INSERT INTO sale (sold_at, status, total) VALUES (CAST(? AS timestamptz), ?, ?) RETURNING id
                """)
                .params(at(localDateTime).toString(), status, total)
                .query(Long.class)
                .single();
    }

    /** Starts both calls at the same moment and returns both results. */
    protected static <T> List<T> twice(Callable<T> call) throws Exception {
        CyclicBarrier start = new CyclicBarrier(2);
        Callable<T> together = () -> {
            start.await();
            return call.call();
        };
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            List<T> results = new ArrayList<>();
            for (Future<T> future : pool.invokeAll(List.of(together, together))) {
                results.add(future.get());
            }
            return results;
        }
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class TestClock {

        @Bean
        @Primary
        MutableClock mutableClock() {
            return new MutableClock(NOW, CAFE_ZONE);
        }
    }
}
