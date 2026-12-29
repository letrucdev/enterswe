package com.example.delivery.tracking;

import static com.example.delivery.test.Api.read;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.example.delivery.test.Api;
import com.example.delivery.test.Infrastructure;
import com.example.delivery.test.MutableClock;
import com.example.delivery.test.TestIssuer;
import com.example.delivery.test.Together;
import com.example.platform.messaging.IncomingMessage;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@AutoConfigureMockMvc
@Import({Infrastructure.class, TrackingIT.Dispatch.class})
class TrackingIT {

    private static final String CODE = "c0de";

    @Autowired
    private JdbcClient jdbc;

    @Autowired
    private JsonMapper json;

    @Autowired
    private DeliveryChangedListener listener;

    @Autowired
    private KafkaTemplate<String, String> kafka;

    @Autowired
    private FakeDispatch dispatch;

    @Autowired
    private CircuitBreaker circuitBreaker;

    @Autowired
    private OAuth2AuthorizedClientService clients;

    @Autowired
    private TestIssuer issuer;

    @Autowired
    private MockMvcTester mvc;

    private Api api;

    @BeforeEach
    void reset() {
        jdbc.sql("TRUNCATE tracking").update();
        dispatch.mode = FakeDispatch.Mode.ANSWER;
        dispatch.pause = Duration.ZERO;
        issuer.tokenPause = Duration.ZERO;
        circuitBreaker.reset();
        api = new Api(mvc);
        // The first call opens the connection and fetches a token, which takes longer than a deadline allows.
        receive(1, "ASSIGNED");
        await().until(() -> locationStatus().equals("AVAILABLE"));
        circuitBreaker.reset();
        dispatch.tokens.clear();
    }

    @Test
    void aVisitorSeesTheStateWithoutPrivateData() {
        MvcTestResult page = track();

        assertThat(read(page, "$.status").toString()).isEqualTo("ASSIGNED");
        assertThat(read(page, "$.location.latitude").toString()).isEqualTo("21.03");
        assertThat(page).bodyText().doesNotContain("ddress", "customer", "fee", "deliveryId");
        assertThat(api.get("/api/v1/tracking/unknown", null)).hasStatus(404);
    }

    // #region order
    @Test
    void repeatedAndLateMessagesChangeNothing() {
        receive(4, "DELIVERED");
        receive(3, "PICKED_UP");
        receive(4, "DELIVERED");

        assertThat(read(track(), "$.status").toString()).isEqualTo("DELIVERED");
    }
    // #endregion order

    @Test
    void messagesArriveThroughKafka() {
        ProducerRecord<String, String> record =
                new ProducerRecord<>("delivery-events", "1", json.writeValueAsString(changed(5, "CANCELLED")));
        record.headers().add(IncomingMessage.ID_HEADER, UUID.randomUUID().toString().getBytes(StandardCharsets.UTF_8));
        record.headers().add(IncomingMessage.TYPE_HEADER, "DeliveryChanged".getBytes(StandardCharsets.UTF_8));
        kafka.send(record);

        await().atMost(Duration.ofSeconds(20))
                .untilAsserted(() -> assertThat(read(track(), "$.status").toString()).isEqualTo("CANCELLED"));
        assertThat(read(track(), "$.locationStatus").toString()).isEqualTo("NOT_APPLICABLE");
    }

    // #region slow
    @Test
    void aSlowDispatchServiceDoesNotSlowDownThePage() throws Exception {
        dispatch.pause = Duration.ofSeconds(2);

        List<Long> millis = Together.run(Collections.<Callable<Long>>nCopies(50, () -> {
            long start = System.nanoTime();
            assertThat(track()).hasStatusOk();
            return Duration.ofNanos(System.nanoTime() - start).toMillis();
        }));

        assertThat(millis).allMatch(time -> time < 500);
        assertThat(circuitBreaker.getState()).isEqualTo(CircuitBreaker.State.OPEN);
        assertThat(locationStatus()).isEqualTo("UNAVAILABLE");
    }
    // #endregion slow

    @Test
    void aSlowIdentityProviderDoesNotSlowDownThePage() {
        clients.removeAuthorizedClient("dispatch", "tracking-service");
        issuer.tokenPause = Duration.ofSeconds(1);

        for (int i = 0; i < 5; i++) {
            long start = System.nanoTime();
            assertThat(track()).hasStatusOk();
            assertThat(Duration.ofNanos(System.nanoTime() - start)).isLessThan(Duration.ofMillis(300));
        }

        // The page does not wait for the token, but somebody does. The next visitors have it.
        await().untilAsserted(() -> {
            circuitBreaker.reset();
            assertThat(locationStatus()).isEqualTo("AVAILABLE");
        });
    }

    @Test
    void aBrokenDispatchServiceIsLeftAloneAfterAWhile() {
        dispatch.mode = FakeDispatch.Mode.BROKEN;
        for (int i = 0; i < 30; i++) {
            assertThat(locationStatus()).isEqualTo("UNAVAILABLE");
        }

        assertThat(dispatch.tokens).hasSizeLessThan(15);
    }

    @Test
    void anUnknownLocationIsNotAFault() {
        dispatch.mode = FakeDispatch.Mode.UNKNOWN;
        for (int i = 0; i < 30; i++) {
            assertThat(locationStatus()).isEqualTo("AVAILABLE");
        }

        assertThat(circuitBreaker.getState()).isEqualTo(CircuitBreaker.State.CLOSED);
    }

    @Test
    void theServiceUsesOneTokenOfItsOwn() {
        track();
        track();

        assertThat(dispatch.tokens).hasSize(2).allMatch(token -> token.startsWith("Bearer ey"));
        assertThat(dispatch.tokens.getFirst()).isEqualTo(dispatch.tokens.getLast());
    }

    private MvcTestResult track() {
        return api.get("/api/v1/tracking/" + CODE, null);
    }

    private String locationStatus() {
        return read(track(), "$.locationStatus");
    }

    private void receive(long version, String status) {
        listener.handle(new IncomingMessage(
                UUID.randomUUID(), "DeliveryChanged", json.writeValueAsString(changed(version, status))));
    }

    private static DeliveryChanged changed(long version, String status) {
        return new DeliveryChanged(1, version, CODE, status, "Driver A", MutableClock.START, MutableClock.START, null,
                null, MutableClock.START);
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Dispatch {

        @Bean
        FakeDispatch fakeDispatch() throws Exception {
            return new FakeDispatch();
        }

        @Bean
        DynamicPropertyRegistrar dispatchAddress(FakeDispatch dispatch) {
            return registry -> registry.add("DISPATCH_GRPC", () -> "static://localhost:" + dispatch.port());
        }
    }
}
