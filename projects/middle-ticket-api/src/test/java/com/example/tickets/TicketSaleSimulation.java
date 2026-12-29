package com.example.tickets;

import static io.gatling.javaapi.core.CoreDsl.StringBody;
import static io.gatling.javaapi.core.CoreDsl.constantUsersPerSec;
import static io.gatling.javaapi.core.CoreDsl.rampUsersPerSec;
import static io.gatling.javaapi.core.CoreDsl.scenario;
import static io.gatling.javaapi.core.CoreDsl.slo;
import static io.gatling.javaapi.http.HttpDsl.http;
import static io.gatling.javaapi.http.HttpDsl.status;

import com.jayway.jsonpath.JsonPath;
import io.gatling.javaapi.core.ScenarioBuilder;
import io.gatling.javaapi.core.Simulation;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

/** The first minute of a sale: many readers, and more buyers than tickets. */
public class TicketSaleSimulation extends Simulation {

    private static final String BASE = System.getProperty("baseUrl", "http://localhost:8080") + "/api/v1";
    private static final int CAPACITY = 1000;
    private static final int READERS_PER_SECOND = 200;
    private static final int BUYERS_PER_SECOND = 50;
    private static final Duration WARM_UP = Duration.ofSeconds(10);
    private static final Duration SALE = Duration.ofSeconds(30);

    private final HttpClient client = HttpClient.newHttpClient();
    private final TestIssuer issuer = newIssuer();
    private final AtomicInteger buyers = new AtomicInteger();
    private final AtomicInteger sold = new AtomicInteger();
    private final Object event = publishEvent();
    private final Integer eventId = JsonPath.read(event, "$.id");
    private final Integer ticketTypeId = JsonPath.read(event, "$.ticketTypes[0].id");

    // #region scenarios
    private final ScenarioBuilder readers = scenario("Readers")
            .exec(http("event").get("/events/" + eventId).check(status().is(200)))
            .exec(http("availability").get("/events/" + eventId + "/availability").check(status().is(200)));

    private final ScenarioBuilder orders = scenario("Buyers")
            .exec(http("order").post("/orders")
                    .header("Authorization", session -> "Bearer " + issuer.token("load-" + buyers.incrementAndGet()))
                    .header("Idempotency-Key", session -> UUID.randomUUID().toString())
                    .body(StringBody("{\"ticketTypeId\": %d, \"quantity\": 1}".formatted(ticketTypeId)))
                    // Sold out is a correct answer, not a failure.
                    .check(status().in(201, 409).saveAs("status")))
            .exec(session -> {
                if (session.getInt("status") == 201) {
                    sold.incrementAndGet();
                }
                return session;
            });

    {
        setUp(
                readers.injectOpen(
                        rampUsersPerSec(1).to(READERS_PER_SECOND / 2.0).during(WARM_UP),
                        constantUsersPerSec(READERS_PER_SECOND / 2.0).during(SALE)),
                orders.injectOpen(
                        rampUsersPerSec(1).to(BUYERS_PER_SECOND).during(WARM_UP),
                        constantUsersPerSec(BUYERS_PER_SECOND).during(SALE)))
                // One connection for each user would use up the ports of this machine.
                .protocols(http.baseUrl(BASE).contentTypeHeader("application/json").shareConnections())
                .slos(
                        slo.requests().errorCount().is(0),
                        slo.request("event").responseTime().percentile(95).lt(100),
                        slo.request("availability").responseTime().percentile(95).lt(100),
                        slo.request("order").responseTime().percentile(95).lt(300));
    }
    // #endregion scenarios

    @Override
    public void after() {
        System.out.printf("%d buyers, %d of %d tickets sold%n", buyers.get(), sold.get(), CAPACITY);
        issuer.close();
        if (sold.get() != Math.min(buyers.get(), CAPACITY)) {
            throw new IllegalStateException("The number of sold tickets is wrong");
        }
    }

    private Object publishEvent() {
        String created = post("/my-events", """
                {"name": "Load test", "venue": "Hanoi", "startsAt": "%s", "salesOpenAt": "%s",
                 "ticketTypes": [{"name": "Standard", "price": 200000, "capacity": %d}]}
                """.formatted(Instant.now().plus(Duration.ofDays(1)), Instant.now().minusSeconds(60), CAPACITY));
        Integer id = JsonPath.read(created, "$.id");
        return JsonPath.parse(post("/my-events/" + id + "/publish", "")).json();
    }

    private String post(String path, String body) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(BASE + path))
                .header("Authorization", "Bearer " + issuer.token("organizer", "ORGANIZER"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        try {
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 300) {
                throw new IllegalStateException(path + " answered " + response.statusCode() + " " + response.body());
            }
            return response.body();
        } catch (Exception ex) {
            throw new IllegalStateException("Is the application running at " + BASE + "?", ex);
        }
    }

    private static TestIssuer newIssuer() {
        try {
            return new TestIssuer(9000);
        } catch (Exception ex) {
            throw new IllegalStateException("Port 9000 must be free: stop the identity provider first", ex);
        }
    }
}
