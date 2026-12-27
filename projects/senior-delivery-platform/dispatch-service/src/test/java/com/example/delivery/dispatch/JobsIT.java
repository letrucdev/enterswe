package com.example.delivery.dispatch;

import static com.example.delivery.test.Api.read;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.delivery.dispatch.message.DispatchCommand.CourierHandedOver;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchCancelled;
import com.example.delivery.dispatch.message.DispatchCommand.HandedOverJob;
import com.example.delivery.test.MutableClock;
import com.example.delivery.test.Together;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;

class JobsIT extends DispatchTestBase {

    @Test
    void theOldestJobGoesFirst() {
        startShift("courier1");
        request(2);
        request(1);

        assigner.run();

        assertThat(statusOf(1)).isEqualTo("ASSIGNED");
        assertThat(statusOf(2)).isEqualTo("WAITING");
        assertThat(read(api.get("/api/v1/couriers/me/job", token("courier1")), "$.pickupAddress").toString())
                .isEqualTo("1 Hàng Bài");
    }

    // #region together
    @RepeatedTest(10)
    void twoInstancesNeverGiveACourierTwoJobs() throws Exception {
        for (int i = 1; i <= 4; i++) {
            startShift("courier" + i);
        }
        for (int i = 1; i <= 9; i++) {
            request(i);
        }

        // Each call is what one running instance of the service does.
        Together.run(List.of(run(), run(), run()));

        assertThat(jdbc.sql("SELECT count(*) FROM job WHERE status = 'ASSIGNED'").query(Long.class).single())
                .isEqualTo(4);
        assertThat(sent()).hasSize(4).containsOnly("CourierAssigned");
    }
    // #endregion together

    @Test
    void aCourierDeliversAndIsFreeAgain() {
        startShift("courier1");
        request(1);
        request(2);
        assigner.run();

        assertThat(step("courier1", 1, "deliver")).hasStatus(409);
        assertThat(step("courier2", 1, "pick-up")).hasStatus(409);
        assertThat(step("courier1", 1, "pick-up")).hasStatus(204);
        assertThat(step("courier1", 1, "pick-up")).hasStatus(204);
        assertThat(api.delete("/api/v1/couriers/me/shift", token("courier1"))).hasStatus(409);
        assertThat(step("courier1", 1, "deliver")).hasStatus(204);
        assigner.run();

        assertThat(sent())
                .containsExactly("CourierAssigned", "ParcelPickedUp", "ParcelDelivered", "CourierAssigned");
        assertThat(jdbc.sql("SELECT count(*) FROM job WHERE delivery_id = 1 AND dropoff_address IS NULL")
                .query(Long.class).single()).isEqualTo(1);
    }

    // #region cancel
    @RepeatedTest(10)
    void aCancellationAndAPickUpCannotBothWin() throws Exception {
        startShift("courier1");
        request(1);
        assigner.run();

        List<Integer> results = Together.run(List.<Callable<Integer>>of(
                () -> step("courier1", 1, "pick-up").getResponse().getStatus(),
                () -> {
                    receive(new DispatchCancelled(1));
                    return 0;
                }));

        boolean pickedUp = results.getFirst() == 204;
        assertThat(statusOf(1)).isEqualTo(pickedUp ? "PICKED_UP" : "RELEASED");
        assertThat(sent()).containsExactly("CourierAssigned", pickedUp ? "ParcelPickedUp" : "DispatchReleased");
    }
    // #endregion cancel

    @Test
    void aRequestThatArrivesAfterItsCancellationIsNotDispatched() {
        startShift("courier1");
        receive(new DispatchCancelled(1));
        request(1);

        assigner.run();

        assertThat(statusOf(1)).isEqualTo("RELEASED");
        assertThat(sent()).containsExactly("DispatchReleased");
    }

    @Test
    void aCourierOfTheOldApplicationContinuesTheirDelivery() {
        receive(new CourierHandedOver("courier1", "Tài xế A", "HOAN_KIEM", true, 21.03, 105.85, MutableClock.START,
                new HandedOverJob(7, "code7", "HOAN_KIEM", "1 Hàng Bài", "2 Tràng Tiền", MutableClock.START,
                        "ASSIGNED")));
        request(8);
        assigner.run();

        assertThat(statusOf(8)).isEqualTo("WAITING");
        assertThat(step("courier1", 7, "pick-up")).hasStatus(204);
        assertThat(sent()).containsExactly("ParcelPickedUp");
    }

    @Test
    void aHandedOverDeliveryGoesBeforeANewJob() {
        startShift("courier1");
        request(8);
        assigner.run();

        receive(new CourierHandedOver("courier1", "Tài xế A", "HOAN_KIEM", true, 21.03, 105.85, MutableClock.START,
                new HandedOverJob(7, "code7", "HOAN_KIEM", "1 Hàng Bài", "2 Tràng Tiền", MutableClock.START,
                        "PICKED_UP")));

        assertThat(statusOf(8)).isEqualTo("WAITING");
        assertThat(step("courier1", 7, "deliver")).hasStatus(204);
        assigner.run();
        assertThat(statusOf(8)).isEqualTo("ASSIGNED");
    }

    @Test
    void onlyCouriersMayUseTheApi() {
        assertThat(api.get("/api/v1/couriers/me/job", null)).hasStatus(401);
        assertThat(api.get("/api/v1/couriers/me/job", issuer.token("an"))).hasStatus(403);
        assertThat(api.put("/api/v1/couriers/me/shift", token("courier1"), "{\"name\": \"A\", \"zone\": \"SAO_HOA\"}"))
                .hasStatus(409);
    }

    private Callable<Object> run() {
        return Executors.callable(assigner::run);
    }
}
