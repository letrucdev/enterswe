package com.example.delivery.monolith;

import static com.example.delivery.test.Api.read;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.delivery.test.Api;
import com.example.delivery.test.Infrastructure;
import com.example.delivery.test.MutableClock;
import com.example.delivery.test.TestIssuer;
import com.example.delivery.test.Together;
import java.time.Duration;
import java.util.Collections;
import java.util.UUID;
import java.util.concurrent.Callable;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** Describes the behaviour clients rely on today. The services must keep it. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(Infrastructure.class)
class MonolithIT {

    @Autowired
    private MockMvcTester mvc;

    @Autowired
    private JdbcClient jdbc;

    @Autowired
    private TestIssuer issuer;

    @Autowired
    private MutableClock clock;

    @Autowired
    private DeliveryService service;

    private Api api;

    @BeforeEach
    void reset() {
        jdbc.sql("TRUNCATE delivery, courier, wallet_entry, wallet RESTART IDENTITY").update();
        clock.set(MutableClock.START);
        api = new Api(mvc);
    }

    @Test
    void aParcelTravelsFromOrderToDoor() {
        topUp("an", 100_000);
        startShift("courier1");
        MvcTestResult placed = place("an", UUID.randomUUID());
        assertThat(placed).hasStatus(201);
        String code = read(placed, "$.code");
        String courier = issuer.token("courier1", "COURIER");

        service.assignAndExpire();
        assertThat(api.put("/api/v1/couriers/me/location", courier, "{\"latitude\": 21.03, \"longitude\": 105.85}"))
                .hasStatus(204);
        assertThat(read(api.get("/api/v1/tracking/" + code, null), "$.location.latitude").toString()).isEqualTo("21.03");
        assertThat(api.post("/api/v1/couriers/me/jobs/1/deliver", courier, "")).hasStatus(409);
        assertThat(api.post("/api/v1/couriers/me/jobs/1/pick-up", courier, "")).hasStatus(204);
        assertThat(api.delete("/api/v1/couriers/me/shift", courier)).hasStatus(409);
        assertThat(api.post("/api/v1/couriers/me/jobs/1/deliver", courier, "")).hasStatus(204);

        assertThat(statusOf(code)).isEqualTo("DELIVERED");
        assertThat(balance("an")).isEqualTo(80_000);
    }

    @Test
    void aWalletNeverGoesBelowZero() throws Exception {
        topUp("an", 100_000);

        var statuses = Together.run(Collections.<Callable<Integer>>nCopies(
                10, () -> place("an", UUID.randomUUID()).getResponse().getStatus()));

        assertThat(statuses).filteredOn(status -> status == 201).hasSize(5);
        assertThat(balance("an")).isZero();
    }

    @Test
    void theSameKeyIsChargedOnce() throws Exception {
        topUp("an", 100_000);
        UUID key = UUID.randomUUID();

        var ids = Together.run(Collections.<Callable<Integer>>nCopies(5, () -> read(place("an", key), "$.id")));

        // Not "is 1": a call that loses still uses up a number of the sequence.
        assertThat(ids).containsOnly(ids.getFirst());
        assertThat(balance("an")).isEqualTo(80_000);
    }

    @Test
    void aTopUpKeyBelongsToOneCustomerAndOneAmount() {
        String key = UUID.randomUUID().toString();

        assertThat(topUp("an", 50_000, key)).hasStatusOk();
        assertThat(topUp("binh", 50_000, key)).hasStatusOk();
        assertThat(topUp("an", 50_000, key)).hasStatusOk();
        assertThat(topUp("an", 70_000, key)).hasStatus(409).bodyText().contains("KEY_REUSED");

        assertThat(balance("an")).isEqualTo(50_000);
        assertThat(balance("binh")).isEqualTo(50_000);
    }

    @Test
    void withoutACourierTheMoneyComesBack() {
        topUp("an", 20_000);
        String code = read(place("an", UUID.randomUUID()), "$.code");
        clock.advance(Duration.ofMinutes(5));

        service.assignAndExpire();
        service.assignAndExpire();

        assertThat(statusOf(code)).isEqualTo("CANCELLED");
        assertThat(balance("an")).isEqualTo(20_000);
    }

    private void topUp(String customer, long amount) {
        assertThat(topUp(customer, amount, UUID.randomUUID().toString())).hasStatusOk();
    }

    private MvcTestResult topUp(String customer, long amount, String key) {
        return api.post("/api/v1/wallets/" + customer + "/top-ups", issuer.token("operator", "OPERATOR"),
                "{\"amount\": %d}".formatted(amount), "Idempotency-Key", key);
    }

    private void startShift(String courier) {
        assertThat(api.put("/api/v1/couriers/me/shift", issuer.token(courier, "COURIER"),
                "{\"name\": \"Tài xế A\", \"zone\": \"HOAN_KIEM\"}")).hasStatus(204);
    }

    private MvcTestResult place(String customer, UUID key) {
        return api.post("/api/v1/deliveries", issuer.token(customer), """
                {"zone": "HOAN_KIEM", "pickupAddress": "1 Hàng Bài", "dropoffAddress": "2 Tràng Tiền"}
                """, "Idempotency-Key", key.toString());
    }

    private String statusOf(String code) {
        return read(api.get("/api/v1/tracking/" + code, null), "$.status");
    }

    private long balance(String customer) {
        return ((Number) read(api.get("/api/v1/wallet", issuer.token(customer)), "$.balance")).longValue();
    }
}
