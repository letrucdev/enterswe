package com.example.delivery.system;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.example.delivery.system.Client.Answer;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** Walks through every step of specs/001-split-monolith/plan.md while customers keep ordering (AC-08, AC-09). */
class MigrationUnderTrafficIT {

    private static final int CUSTOMERS = 6;
    private static final int COURIERS = 12;
    private static final long MONEY = 50_000_000;
    private static final Map<String, String> MIGRATION = Map.of("SPRING_PROFILES_ACTIVE", "migration");
    private static final Map<String, String> CONTRACT =
            Map.of("FLYWAY_LOCATIONS", "classpath:db/migration,classpath:db/contract");

    @Test
    void customersNoticeNothing() throws Exception {
        try (Platform platform = new Platform();
                Traffic traffic = new Traffic(platform.infra.issuer, platform.customers)) {
            // Step 0: the gateway in front of the old application.
            ServiceProcess monolith = platform.monolith();
            ServiceProcess gateway = platform.gateway(platform.orders, platform.orders);
            monolith.awaitReady();
            gateway.awaitReady();
            platform.orders.to(monolith.port);
            platform.gateway.to(gateway.port);
            for (int i = 0; i < CUSTOMERS; i++) {
                platform.topUp("customer" + i, MONEY);
            }
            traffic.start(CUSTOMERS, COURIERS);
            settle();

            // Step 1: order-service replaces the old application. For a moment both use the database.
            ServiceProcess orders = platform.orderService(MIGRATION).awaitReady();
            platform.orders.to(monolith.port, orders.port);
            settle();
            platform.orders.to(orders.port);
            monolith.stop();

            // Step 2: tracking-service gets a copy, then the route.
            ServiceProcess tracking = platform.trackingService().awaitReady();
            platform.tracking.to(tracking.port);
            replay(platform);
            awaitSameDeliveries(platform);
            gateway = switchGateway(platform, gateway, platform.tracking, platform.orders);
            settle();

            // Step 3: dispatch-service takes over all couriers and waiting deliveries at one moment, then the route.
            ServiceProcess dispatch = platform.dispatchService().awaitReady();
            platform.dispatch.to(dispatch.port);
            platform.dispatchGrpc.to(dispatch.grpcPort);
            ServiceProcess nextGateway = platform.gateway(platform.tracking, platform.dispatch).awaitReady();
            Answer handover = platform.operators.post(
                    "/api/v1/operations/dispatch-handover", platform.operator(), "");
            assertThat(handover.status()).isEqualTo(200);
            assertThat((int) handover.read("$.couriers")).isEqualTo(COURIERS);
            await().atMost(Duration.ofSeconds(20)).until(() -> couriersAt(platform) == COURIERS);
            platform.gateway.to(nextGateway.port);
            gateway.stop();
            settle();

            // Step 4: without the old code.
            orders = replaceOrders(platform, orders, Map.of());
            settle();

            // Step 5: without the old tables. Nobody reads them any more.
            replaceOrders(platform, orders, CONTRACT);
            settle();

            traffic.stopOrdering();
            awaitNoOpenDelivery(platform);
            awaitSameDeliveries(platform);

            assertThat(traffic.customerProblems).isEmpty();
            assertThat(traffic.courierProblems).isEmpty();
            assertNothingIsLost(platform, traffic);
            System.out.printf("%d requests of customers, %d deliveries, couriers asked to wait %d times%n",
                    traffic.customerRequests.get(), traffic.placed.size(), traffic.courierPauses.get());
        }
    }

    private static ServiceProcess switchGateway(
            Platform platform, ServiceProcess old, Route tracking, Route couriers) throws Exception {
        ServiceProcess next = platform.gateway(tracking, couriers).awaitReady();
        platform.gateway.to(next.port);
        old.stop();
        return next;
    }

    private static ServiceProcess replaceOrders(Platform platform, ServiceProcess old, Map<String, String> settings)
            throws Exception {
        ServiceProcess next = platform.orderService(settings).awaitReady();
        platform.orders.to(next.port);
        old.stop();
        return next;
    }

    private static void replay(Platform platform) throws Exception {
        Object next = 0;
        while (next != null) {
            Answer answer = platform.operators.post(
                    "/api/v1/operations/deliveries/replay?after=" + next, platform.operator(), "");
            assertThat(answer.status()).isEqualTo(200);
            next = answer.read("$.next");
        }
    }

    private static void assertNothingIsLost(Platform platform, Traffic traffic) {
        List<String> known = platform.database("tracking")
                .sql("SELECT code FROM tracking").query(String.class).list();
        assertThat(known).containsAll(traffic.placed);

        long wallets = number(platform, "orders", "SELECT sum(balance) FROM wallet");
        long fees = number(platform, "orders", "SELECT coalesce(sum(fee), 0) FROM delivery WHERE status <> 'CANCELLED'");
        assertThat(wallets + fees).isEqualTo(CUSTOMERS * MONEY);

        assertThat(number(platform, "orders", "SELECT count(*) FROM delivery WHERE status = 'DELIVERED'"))
                .isEqualTo(traffic.placed.size());
        assertThat(number(platform, "orders",
                "SELECT count(*) FROM information_schema.tables WHERE table_name = 'courier'")).isZero();
    }

    /** The copy is right when every delivery has the same state on both sides. */
    private static void awaitSameDeliveries(Platform platform) {
        await().atMost(Duration.ofSeconds(30)).ignoreExceptions().until(() -> {
            var expected = platform.database("orders")
                    .sql("SELECT code || status FROM delivery WHERE status = 'DELIVERED'").query(String.class).set();
            var actual = platform.database("tracking")
                    .sql("SELECT code || status FROM tracking").query(String.class).set();
            return !expected.isEmpty() && actual.containsAll(expected);
        });
    }

    private static void awaitNoOpenDelivery(Platform platform) {
        await().atMost(Duration.ofSeconds(60)).until(() -> number(platform, "orders",
                "SELECT count(*) FROM delivery WHERE status NOT IN ('DELIVERED', 'CANCELLED')") == 0);
    }

    private static long couriersAt(Platform platform) {
        return number(platform, "dispatch", "SELECT count(*) FROM courier");
    }

    private static long number(Platform platform, String service, String sql) {
        return platform.database(service).sql(sql).query(Long.class).single();
    }

    /** Lets the traffic use the new state for a while. */
    private static void settle() throws InterruptedException {
        Thread.sleep(2000);
    }
}
