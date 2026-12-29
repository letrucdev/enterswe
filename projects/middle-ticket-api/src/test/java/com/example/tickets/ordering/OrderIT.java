package com.example.tickets.ordering;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.example.tickets.IntegrationTest;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CompletableFuture;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import org.springframework.transaction.support.TransactionTemplate;

class OrderIT extends IntegrationTest {

    @Autowired
    private OrderExpiry expiry;

    @Autowired
    private TransactionTemplate transaction;

    // #region oversell
    @Test
    void twoHundredBuyersCannotTakeMoreThanFiftyTickets() throws Exception {
        long type = publishEvent("Music night", "Hanoi", 50);
        List<Callable<MvcTestResult>> buyers = IntStream.range(0, 200)
                .<Callable<MvcTestResult>>mapToObj(i -> () -> order("buyer-" + i, type, 1))
                .toList();

        List<MvcTestResult> answers = together(buyers);

        assertThat(answers).filteredOn(answer -> answer.getResponse().getStatus() == 201).hasSize(50);
        assertThat(answers)
                .filteredOn(answer -> answer.getResponse().getStatus() != 201)
                .allSatisfy(answer -> assertCode(answer, "SOLD_OUT"));
        assertThat(available(type)).isZero();
    }
    // #endregion oversell

    // #region limit
    @Test
    void parallelOrdersOfOneCustomerRespectTheLimit() {
        long type = publishEvent("Music night", "Hanoi", 50);

        // The first order is placed but not committed, so the second one cannot see it yet.
        CompletableFuture<MvcTestResult> second = transaction.execute(status -> {
            assertThat(order("an", type, 3)).hasStatus(201);
            var waiting = CompletableFuture.supplyAsync(() -> order("an", type, 3));
            await().until(this::someoneWaitsForALock);
            return waiting;
        });

        assertCode(second.join(), "TICKET_LIMIT_REACHED");
        assertThat(available(type)).isEqualTo(47);
    }
    // #endregion limit

    @Test
    void theSameKeyGivesTheSameOrder() throws Exception {
        long type = publishEvent("Music night", "Hanoi", 50);
        UUID key = UUID.randomUUID();
        Callable<Long> send = () -> orderId(order("an", key, type, 2));

        List<Long> ids = together(List.of(send, send, send));

        assertThat(ids).containsOnly(ids.getFirst());
        assertThat(available(type)).isEqualTo(48);
        assertThat(order("an", key, type, 1)).hasStatus(422);
    }

    @Test
    void ticketsCannotBeOrderedBeforeTheOpening() {
        long type = publishEvent("Music night", "Hanoi", 50);
        clock.set(NOW.minusSeconds(61));

        assertCode(order("an", type, 1), "SALES_CLOSED");
    }

    @Test
    void someoneElsesOrderLooksMissing() {
        long id = orderId(order("an", publishEvent("Music night", "Hanoi", 50), 1));
        String other = issuer.token("binh");

        assertThat(get("/api/v1/orders/" + id, other)).hasStatus(404);
        assertThat(call(HttpMethod.POST, "/api/v1/orders/" + id + "/cancel", other, "")).hasStatus(404);
        assertThat(call(HttpMethod.POST, "/api/v1/orders/" + id + "/payment", other, "")).hasStatus(404);
        assertThat(IntegrationTest.<List<Object>>read(get("/api/v1/orders", other), "$.items")).isEmpty();
    }

    @Test
    void cancellingGivesTheSeatsBackOnce() {
        long type = publishEvent("Music night", "Hanoi", 50);
        long id = orderId(order("an", type, 4));
        assertCode(order("an", type, 1), "TICKET_LIMIT_REACHED");
        String cancel = "/api/v1/orders/" + id + "/cancel";

        assertThat(call(HttpMethod.POST, cancel, issuer.token("an"), "")).hasStatusOk();
        assertCode(call(HttpMethod.POST, cancel, issuer.token("an"), ""), "ORDER_CLOSED");

        assertThat(available(type)).isEqualTo(50);
        assertThat(order("an", type, 1)).hasStatus(201);
    }

    // #region expire
    @Test
    void anOldOrderExpiresOnceEvenWithTwoServers() {
        long type = publishEvent("Music night", "Hanoi", 50);
        long id = orderId(order("an", type, 2));
        clock.advance(Duration.ofMinutes(10).minusMillis(1));
        assertThat(expiry.expireBatch()).isZero();
        clock.advance(Duration.ofMillis(1));

        // The first server has not committed yet when the second one looks.
        transaction.executeWithoutResult(status -> {
            assertThat(expiry.expireBatch()).isEqualTo(1);
            assertThat(CompletableFuture.supplyAsync(expiry::expireBatch))
                    .succeedsWithin(Duration.ofSeconds(5))
                    .isEqualTo(0);
        });

        assertThat(expiry.expireBatch()).isZero();
        assertThat(statusOf(id)).isEqualTo("EXPIRED");
        assertThat(available(type)).isEqualTo(50);
    }
    // #endregion expire

    @Test
    void ordersAreListedNewestFirst() {
        long first = orderId(order("an", publishEvent("A", "Hue", 5), 1));
        long second = orderId(order("an", publishEvent("B", "Hue", 5), 1));

        var page = get("/api/v1/orders?size=1", issuer.token("an"));

        assertThat(page).bodyJson().extractingPath("$.items[0].id").isEqualTo((int) second);
        assertThat(get("/api/v1/orders?size=1&before=" + read(page, "$.next"), issuer.token("an")))
                .bodyJson().extractingPath("$.items[0].id").isEqualTo((int) first);
    }

    private boolean someoneWaitsForALock() {
        return jdbc.sql("""
                SELECT EXISTS (
                    SELECT FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock')
                """).query(Boolean.class).single();
    }

    private static void assertCode(MvcTestResult result, String code) {
        assertThat(result).hasStatus(409).bodyJson().extractingPath("$.code").isEqualTo(code);
    }
}
