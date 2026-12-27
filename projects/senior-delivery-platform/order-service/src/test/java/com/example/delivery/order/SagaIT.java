package com.example.delivery.order;

import static com.example.delivery.test.Api.read;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.delivery.order.message.DispatchEvent.CourierAssigned;
import com.example.delivery.order.message.DispatchEvent.DispatchReleased;
import com.example.delivery.order.message.DispatchEvent.ParcelDelivered;
import com.example.delivery.order.message.DispatchEvent.ParcelPickedUp;
import com.example.delivery.test.MutableClock;
import com.example.delivery.test.Together;
import java.time.Duration;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import org.junit.jupiter.api.Test;

/** The finished state: another service looks for couriers. */
class SagaIT extends OrderTestBase {

    @Test
    void aDeliveryIsPaidAndHandedToDispatch() {
        long id = placePaid("an");

        assertThat(balance("an")).isZero();
        assertThat(sent("dispatch-commands")).containsExactly("DispatchRequested");

        receive(new CourierAssigned(id, "courier1", "Tài xế A", MutableClock.START));
        receive(new ParcelPickedUp(id, "courier1", "Tài xế A", MutableClock.START));
        receive(new ParcelDelivered(id, MutableClock.START));

        assertThat(statusOf(id)).isEqualTo("DELIVERED");
        assertThat(sent("delivery-events")).hasSize(4);
        assertThat(jdbc.sql("SELECT version FROM delivery").query(Long.class).single()).isEqualTo(4);
    }

    @Test
    void aWalletNeverGoesBelowZero() throws Exception {
        topUp("an", 5 * FEE);

        List<Integer> statuses = Together.run(Collections.<Callable<Integer>>nCopies(
                10, () -> place("an", UUID.randomUUID()).getResponse().getStatus()));

        assertThat(statuses).filteredOn(status -> status == 201).hasSize(5);
        assertThat(balance("an")).isZero();
        assertThat(sent("dispatch-commands")).hasSize(5);
    }

    @Test
    void theSameKeyIsChargedOnce() throws Exception {
        topUp("an", 5 * FEE);
        UUID key = UUID.randomUUID();

        List<Integer> ids = Together.run(Collections.<Callable<Integer>>nCopies(5, () -> read(place("an", key), "$.id")));

        // Not "is 1": a call that loses still uses up a number of the sequence.
        assertThat(ids).containsOnly(ids.getFirst());
        assertThat(balance("an")).isEqualTo(4 * FEE);
    }

    // #region timeout
    @Test
    void withoutACourierTheMoneyComesBackExactlyOnce() {
        long id = placePaid("an");
        clock.advance(Duration.ofMinutes(5));

        expiry.run();
        expiry.run();
        assertThat(statusOf(id)).isEqualTo("CANCELLING");
        assertThat(balance("an")).isZero();
        assertThat(sent("dispatch-commands")).containsExactly("DispatchRequested", "DispatchCancelled");

        UUID messageId = UUID.randomUUID();
        receive(messageId, new DispatchReleased(id));
        receive(messageId, new DispatchReleased(id));
        receive(new DispatchReleased(id));

        assertThat(statusOf(id)).isEqualTo("CANCELLED");
        assertThat(balance("an")).isEqualTo(FEE);
    }
    // #endregion timeout

    @Test
    void aCourierWhoWasFasterKeepsTheDeliveryAndTheMoney() {
        long id = placePaid("an");
        receive(new CourierAssigned(id, "courier1", "Tài xế A", MutableClock.START));
        assertThat(read(cancel("an", id), "$.status").toString()).isEqualTo("CANCELLING");

        receive(new ParcelPickedUp(id, "courier1", "Tài xế A", MutableClock.START));

        assertThat(statusOf(id)).isEqualTo("PICKED_UP");
        assertThat(balance("an")).isZero();
        assertThat(cancel("an", id)).hasStatus(409);
    }

    @Test
    void anAssignmentThatArrivesDuringACancellationIsIgnored() {
        long id = placePaid("an");
        assertThat(cancel("an", id)).hasStatusOk();

        receive(new CourierAssigned(id, "courier1", "Tài xế A", MutableClock.START));

        assertThat(statusOf(id)).isEqualTo("CANCELLING");
    }

    @Test
    void cancellingTwiceIsCancellingOnce() {
        long id = placePaid("an");

        assertThat(cancel("an", id)).hasStatusOk();
        assertThat(cancel("an", id)).hasStatusOk();

        assertThat(sent("dispatch-commands")).containsExactly("DispatchRequested", "DispatchCancelled");
    }

    @Test
    void customersSeeOnlyTheirOwnDeliveries() {
        long id = placePaid("an");

        assertThat(api.get("/api/v1/deliveries/" + id, issuer.token("binh"))).hasStatus(404);
        assertThat(cancel("binh", id)).hasStatus(404);
        assertThat(api.get("/api/v1/deliveries/" + id, null)).hasStatus(401);
        assertThat(api.get("/api/v1/deliveries/" + id, issuer.tokenForAnotherApplication("an"))).hasStatus(401);
        assertThat(api.post("/api/v1/operations/deliveries/replay", issuer.token("an"), "")).hasStatus(403);
    }

    @Test
    void theOldCourierApiIsGone() {
        assertThat(api.get("/api/v1/couriers/me/job", issuer.token("courier1", "COURIER"))).hasStatus(404);
    }
}
