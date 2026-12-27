package com.example.delivery.order;

import static com.example.delivery.test.Api.read;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.delivery.order.legacy.Handover;
import com.example.delivery.order.legacy.LegacyAssigner;
import com.example.delivery.order.message.DispatchEvent.DispatchReleased;
import com.example.delivery.test.Together;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.test.context.TestPropertySource;

/** The state between the old application and the finished split. It has its own schema, because the contract migrations have not run. */
@TestPropertySource(properties = {
        "spring.profiles.include=migration",
        "spring.flyway.default-schema=migration", "spring.datasource.hikari.schema=migration"})
class MigrationIT extends OrderTestBase {

    @Autowired
    private LegacyAssigner assigner;

    @Autowired
    private Handover handover;

    private String courier;

    @BeforeEach
    void resetCouriers() {
        jdbc.sql("TRUNCATE courier").update();
        jdbc.sql("UPDATE dispatch_owner SET owner = 'LOCAL'").update();
        courier = issuer.token("courier1", "COURIER");
    }

    @Test
    void beforeTheHandoverEverythingHappensHere() {
        startShift(courier);
        long id = placePaid("an");
        assigner.run();
        assertThat(api.post("/api/v1/couriers/me/jobs/" + id + "/pick-up", courier, "")).hasStatus(204);
        assertThat(cancel("an", id)).hasStatus(409);
        assertThat(api.post("/api/v1/couriers/me/jobs/" + id + "/deliver", courier, "")).hasStatus(204);

        assertThat(statusOf(id)).isEqualTo("DELIVERED");
        assertThat(sent("dispatch-commands")).isEmpty();
        assertThat(sent("delivery-events")).hasSize(4);
    }

    @Test
    void beforeTheHandoverMoneyComesBackAtOnce() {
        long id = placePaid("an");
        clock.advance(Duration.ofMinutes(5));

        expiry.run();

        assertThat(statusOf(id)).isEqualTo("CANCELLED");
        assertThat(balance("an")).isEqualTo(FEE);
    }

    // #region old-application
    @Test
    void theDatabaseFillsWhatTheOldApplicationDoesNotKnow() {
        startShift(courier);
        long id = placePaid("an");

        // The statement of the old application, which does not know the column courier_name.
        jdbc.sql("UPDATE delivery SET status = 'ASSIGNED', courier_id = 'courier1' WHERE id = ?").param(id).update();

        assertThat(read(api.get("/api/v1/deliveries/" + id, issuer.token("an")), "$.courierName").toString())
                .isEqualTo("Tài xế A");
    }
    // #endregion old-application

    @Test
    void theHandoverSendsCouriersJobsAndWaitingDeliveriesOnce() {
        startShift(courier);
        placePaid("an");
        assigner.run();
        placePaid("binh");

        assertThat(handover.run()).isEqualTo(new Handover.Result(1, 1));
        assertThat(handover.run()).isEqualTo(new Handover.Result(0, 0));

        assertThat(sent("dispatch-commands")).containsExactly("CourierHandedOver", "DispatchRequested");
        assertThat(api.get("/api/v1/couriers/me/job", courier)).hasStatus(503).containsHeader(HttpHeaders.RETRY_AFTER);
    }

    // #region race
    @Test
    void everyDeliveryHasExactlyOneDispatcher() throws Exception {
        int customers = 20;
        for (int i = 0; i < customers; i++) {
            topUp("customer" + i, FEE);
        }
        List<Callable<Integer>> calls = new ArrayList<>();
        for (int i = 0; i < customers; i++) {
            String customer = "customer" + i;
            calls.add(() -> place(customer, UUID.randomUUID()).getResponse().getStatus());
        }
        calls.add(customers / 2, () -> handover.run().couriers());

        assertThat(Together.run(calls)).filteredOn(status -> status == 201).hasSize(customers);

        assertThat(jdbc.sql("""
                SELECT count(*) FROM delivery d
                WHERE (SELECT count(*) FROM outbox_message m
                       WHERE m.type = 'DispatchRequested' AND m.message_key = d.id::text) <> 1
                """).query(Long.class).single()).isZero();
    }
    // #endregion race

    @Test
    void afterTheHandoverACancellationWaitsForTheAnswer() {
        long id = placePaid("an");
        handover.run();

        assertThat(read(cancel("an", id), "$.status").toString()).isEqualTo("CANCELLING");
        receive(new DispatchReleased(id));

        assertThat(balance("an")).isEqualTo(FEE);
    }

    @Test
    void aReplaySendsEveryDeliveryWithANewVersion() {
        placePaid("an");
        placePaid("binh");

        var result = api.post("/api/v1/operations/deliveries/replay", operator(), "");

        assertThat(((Number) read(result, "$.count")).intValue()).isEqualTo(2);
        assertThat(sent("delivery-events")).hasSize(4);
        assertThat(jdbc.sql("SELECT min(version) FROM delivery").query(Long.class).single()).isEqualTo(2);
    }

    private void startShift(String token) {
        assertThat(api.put("/api/v1/couriers/me/shift", token, "{\"name\": \"Tài xế A\", \"zone\": \"HOAN_KIEM\"}"))
                .hasStatus(204);
    }
}
