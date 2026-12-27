package com.example.delivery.system;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.example.delivery.system.Client.Answer;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.regex.Pattern;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/** The finished system, while parts of it break. */
class FaultsIT {

    private static final long FEE = 20_000;
    private static final long REMOTE_FEE = 30_000;

    private static Platform platform;
    private static ServiceProcess orders;
    private static ServiceProcess dispatch;
    private static ServiceProcess tracking;
    private static ServiceProcess gateway;

    @BeforeAll
    static void start() throws Exception {
        platform = new Platform();
        orders = platform.orderService(Map.of("SEARCH_LIMIT", "30s"));
        dispatch = platform.dispatchService();
        tracking = platform.trackingService();
        gateway = platform.gateway(platform.tracking, platform.dispatch);
        platform.orders.to(orders.awaitReady().port);
        platform.dispatch.to(dispatch.awaitReady().port);
        platform.dispatchGrpc.to(dispatch.grpcPort);
        platform.tracking.to(tracking.awaitReady().port);
        platform.gateway.to(gateway.awaitReady().port);
    }

    @AfterAll
    static void stop() throws Exception {
        platform.close();
    }

    // #region outage
    @Test
    void orderingAndTrackingWorkWithoutDispatch() throws Exception {
        platform.topUp("an", REMOTE_FEE);
        dispatch.kill();
        String code;
        try {
            Answer placed = platform.customers.place(user("an"), "LONG_BIEN");
            assertThat(placed.status()).isEqualTo(201);
            code = placed.read("$.code");
            awaitStatus(code, "PLACED");
        } finally {
            dispatch = platform.dispatchService().awaitReady();
            platform.dispatch.to(dispatch.port);
            platform.dispatchGrpc.to(dispatch.grpcPort);
        }

        startShift("courier-outage", "LONG_BIEN");
        awaitStatus(code, "ASSIGNED");
    }
    // #endregion outage

    // #region slow
    @Test
    void aSlowDispatchServiceOnlyCostsTheLocation() throws Exception {
        platform.topUp("binh", REMOTE_FEE);
        startShift("courier-slow", "LONG_BIEN");
        String code = platform.customers.place(user("binh"), "LONG_BIEN").read("$.code");
        awaitStatus(code, "ASSIGNED");

        platform.dispatchGrpc.delayAnswers(Duration.ofSeconds(2));
        try {
            for (int i = 0; i < 30; i++) {
                long start = System.nanoTime();
                Answer page = platform.customers.get("/api/v1/tracking/" + code, null);
                assertThat(Duration.ofNanos(System.nanoTime() - start)).isLessThan(Duration.ofMillis(500));
                assertThat((String) page.read("$.status")).isEqualTo("ASSIGNED");
                assertThat((String) page.read("$.locationStatus")).isEqualTo("UNAVAILABLE");
            }
        } finally {
            platform.dispatchGrpc.delayAnswers(Duration.ZERO);
        }
        await().atMost(Duration.ofSeconds(20)).until(() -> platform.customers.get("/api/v1/tracking/" + code, null)
                .read("$.locationStatus").equals("AVAILABLE"));
    }
    // #endregion slow

    @Test
    void withoutACourierTheMoneyComesBack() throws Exception {
        long fee = 25_000;
        platform.topUp("chi", fee);
        String code = platform.customers.place(user("chi"), "CAU_GIAY").read("$.code");
        assertThat(balance("chi")).isZero();

        await().atMost(Duration.ofSeconds(60)).until(() -> balance("chi") == fee);
        awaitStatus(code, "CANCELLED");
    }

    // #region leaving
    @Test
    void aLeavingInstanceFinishesItsWork() throws Exception {
        ServiceProcess leaving = platform.orderService(Map.of("SEARCH_LIMIT", "30s")).awaitReady();
        platform.orders.to(orders.port, leaving.port);
        try (Traffic traffic = new Traffic(platform.infra.issuer, platform.customers)) {
            for (int i = 0; i < 6; i++) {
                platform.topUp("customer" + i, 100 * FEE);
            }
            traffic.start(6, 0);
            Thread.sleep(1500);

            platform.orders.to(orders.port);
            leaving.stop();
            Thread.sleep(1000);

            traffic.stopOrdering();
            assertThat(traffic.placed).isNotEmpty();
            assertThat(traffic.customerProblems).isEmpty();
        }
    }
    // #endregion leaving

    @Test
    void aRequestKeepsItsTraceOnTheWayToKafka() throws Exception {
        platform.topUp("dung", FEE);
        String traceId = "4bf92f3577b34da6a3ce929d0e0e4736";
        HttpRequest request = HttpRequest.newBuilder(URI.create(platform.gateway.url() + "/api/v1/deliveries"))
                .header("Authorization", "Bearer " + user("dung"))
                .header("Idempotency-Key", UUID.randomUUID().toString())
                .header("Content-Type", "application/json")
                .header("traceparent", "00-" + traceId + "-00f067aa0ba902b7-01")
                .POST(HttpRequest.BodyPublishers.ofString(
                        "{\"zone\": \"HOAN_KIEM\", \"pickupAddress\": \"A\", \"dropoffAddress\": \"B\"}"))
                .build();
        HttpClient.newHttpClient().send(request, BodyHandlers.discarding());

        assertThat(platform.database("orders")
                        .sql("SELECT count(*) FROM outbox_message WHERE traceparent LIKE ?")
                        .param("%" + traceId + "%")
                        .query(Long.class)
                        .single())
                .isEqualTo(2);
    }

    // #region alerts
    /** An alert about a series that does not exist never fires and never complains. */
    @Test
    void everyAlertAsksForASeriesThatExists() throws Exception {
        platform.customers.get("/api/v1/tracking/unknown", null);
        platform.customers.place(user("nobody"), "HOAN_KIEM");
        String metrics = metricsOf(orders) + metricsOf(tracking) + metricsOf(dispatch) + metricsOf(gateway);
        Set<String> wanted = new TreeSet<>();
        Pattern.compile("\\b([a-z]+(?:_[a-z]+)+)\\{")
                .matcher(Files.readString(Path.of("../ops/alerts.yaml")))
                .results()
                .forEach(match -> wanted.add(match.group(1)));

        assertThat(wanted).hasSizeGreaterThan(4);
        assertThat(wanted).allSatisfy(name -> assertThat(metrics).containsPattern("(?m)^" + name + "[{ ]"));
        assertThat(metrics).contains("le=\"0.3\"", "le=\"0.5\"", "le=\"5.0\"");
    }
    // #endregion alerts

    private static String metricsOf(ServiceProcess process) throws Exception {
        return HttpClient.newHttpClient()
                .send(HttpRequest.newBuilder(
                                URI.create("http://localhost:" + process.managementPort + "/actuator/prometheus"))
                        .build(), BodyHandlers.ofString())
                .body();
    }

    private static void startShift(String courier, String zone) throws Exception {
        Answer answer = platform.customers.put("/api/v1/couriers/me/shift",
                platform.infra.issuer.token(courier, "COURIER"),
                "{\"name\": \"Tài xế A\", \"zone\": \"%s\"}".formatted(zone));
        assertThat(answer.status()).isEqualTo(204);
    }

    private static void awaitStatus(String code, String status) {
        await().atMost(Duration.ofSeconds(30)).until(() -> {
            Answer page = platform.customers.get("/api/v1/tracking/" + code, null);
            return page.status() == 200 && page.read("$.status").equals(status);
        });
    }

    private static long balance(String customer) throws Exception {
        return ((Number) platform.customers.get("/api/v1/wallet", user(customer)).read("$.balance")).longValue();
    }

    private static String user(String name) {
        return platform.infra.issuer.token(name);
    }
}
