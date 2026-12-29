package com.example.tickets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.example.tickets.messaging.OutboxRelay;
import com.jayway.jsonpath.JsonPath;
import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.awaitility.core.ThrowingRunnable;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.micrometer.tracing.test.autoconfigure.AutoConfigureTracing;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.cache.CacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTracing
@Import({ContainerInfrastructure.class, LocalInfrastructure.class, IntegrationTest.Fakes.class})
public abstract class IntegrationTest {

    protected static final Instant NOW = Instant.parse("2027-03-01T03:00:00Z");
    protected static final String ORGANIZER = "organizer";

    @Autowired
    protected MockMvcTester mvc;

    @Autowired
    protected JdbcClient jdbc;

    @Autowired
    protected MutableClock clock;

    @Autowired
    protected TestIssuer issuer;

    @Autowired
    private OutboxRelay relay;

    @Autowired
    private CacheManager caches;

    @BeforeEach
    void reset() {
        jdbc.sql("""
                TRUNCATE event, ticket_type, ticket_stock, ticket_order, payment, payment_notification, ticket,
                         outbox_message, processed_message RESTART IDENTITY
                """).update();
        clearCaches();
        clock.set(NOW);
    }

    protected void clearCaches() {
        caches.getCacheNames().forEach(name -> caches.getCache(name).clear());
    }

    /** Plays the scheduled relay until the consumers have done their work. */
    protected void eventually(ThrowingRunnable assertion) {
        await().atMost(Duration.ofSeconds(20)).pollInterval(Duration.ofMillis(50)).untilAsserted(() -> {
            relay.relay();
            assertion.run();
        });
    }

    protected MvcTestResult call(HttpMethod method, String uri, String token, String body, String... headers) {
        var request = mvc.method(method).uri(uri);
        if (token != null) {
            request.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        }
        if (body != null) {
            request.contentType(MediaType.APPLICATION_JSON).content(body);
        }
        for (int i = 0; i < headers.length; i += 2) {
            request.header(headers[i], headers[i + 1]);
        }
        return request.exchange();
    }

    protected MvcTestResult get(String uri, String token) {
        return call(HttpMethod.GET, uri, token, null);
    }

    protected static <T> T read(MvcTestResult result, String path) {
        try {
            return JsonPath.read(
                    result.getResponse().getContentAsString(StandardCharsets.UTF_8), path);
        } catch (UnsupportedEncodingException ex) {
            throw new IllegalStateException(ex);
        }
    }

    /** A published event that is on sale now and starts in 30 days. Has one ticket type, whose id is returned. */
    protected long publishEvent(String name, String venue, int capacity) {
        long eventId = draftEvent(name, venue, NOW.plus(Duration.ofDays(30)), capacity);
        var published = call(HttpMethod.POST, "/api/v1/my-events/" + eventId + "/publish", organizer(), "");
        assertThat(published).hasStatusOk();
        return IntegrationTest.<Number>read(published, "$.ticketTypes[0].id").longValue();
    }

    protected long draftEvent(String name, String venue, Instant startsAt, int capacity) {
        var created = call(HttpMethod.POST, "/api/v1/my-events", organizer(), """
                {"name": "%s", "venue": "%s", "startsAt": "%s", "salesOpenAt": "%s",
                 "ticketTypes": [{"name": "Standard", "price": 200000, "capacity": %d}]}
                """.formatted(name, venue, startsAt, NOW.minusSeconds(60), capacity));
        assertThat(created).hasStatus(201);
        return IntegrationTest.<Number>read(created, "$.id").longValue();
    }

    protected String organizer() {
        return issuer.token(ORGANIZER, "ORGANIZER");
    }

    protected MvcTestResult order(String customer, long ticketTypeId, int quantity) {
        return order(customer, UUID.randomUUID(), ticketTypeId, quantity);
    }

    protected MvcTestResult order(String customer, UUID key, long ticketTypeId, int quantity) {
        return call(HttpMethod.POST, "/api/v1/orders", issuer.token(customer),
                "{\"ticketTypeId\": %d, \"quantity\": %d}".formatted(ticketTypeId, quantity),
                "Idempotency-Key", key.toString());
    }

    protected long orderId(MvcTestResult placed) {
        assertThat(placed).hasStatus(201);
        return IntegrationTest.<Number>read(placed, "$.id").longValue();
    }

    protected int available(long ticketTypeId) {
        return jdbc.sql("SELECT available FROM ticket_stock WHERE ticket_type_id = ?")
                .param(ticketTypeId)
                .query(Integer.class)
                .single();
    }

    protected String statusOf(long orderId) {
        return jdbc.sql("SELECT status FROM ticket_order WHERE id = ?").param(orderId).query(String.class).single();
    }

    /** Starts all calls at the same moment and returns their results. */
    protected static <T> List<T> together(List<Callable<T>> calls) throws Exception {
        CountDownLatch start = new CountDownLatch(1);
        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<T>> futures = new ArrayList<>();
            for (Callable<T> call : calls) {
                futures.add(pool.submit(() -> {
                    start.await();
                    return call.call();
                }));
            }
            start.countDown();
            List<T> results = new ArrayList<>();
            for (Future<T> future : futures) {
                results.add(future.get());
            }
            return results;
        }
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Fakes {

        @Bean
        @Primary
        MutableClock mutableClock() {
            return new MutableClock(NOW);
        }

        @Bean
        TestIssuer testIssuer() throws Exception {
            return new TestIssuer();
        }

        @Bean
        DynamicPropertyRegistrar issuerAddress(TestIssuer issuer) {
            return registry -> registry.add("spring.security.oauth2.resourceserver.jwt.issuer-uri", issuer::uri);
        }
    }
}
