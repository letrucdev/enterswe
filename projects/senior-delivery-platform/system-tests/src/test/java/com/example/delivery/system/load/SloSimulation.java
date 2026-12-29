package com.example.delivery.system.load;

import static io.gatling.javaapi.core.CoreDsl.StringBody;
import static io.gatling.javaapi.core.CoreDsl.constantUsersPerSec;
import static io.gatling.javaapi.core.CoreDsl.details;
import static io.gatling.javaapi.core.CoreDsl.exec;
import static io.gatling.javaapi.core.CoreDsl.global;
import static io.gatling.javaapi.core.CoreDsl.jsonPath;
import static io.gatling.javaapi.core.CoreDsl.rampUsersPerSec;
import static io.gatling.javaapi.core.CoreDsl.scenario;
import static io.gatling.javaapi.http.HttpDsl.http;
import static io.gatling.javaapi.http.HttpDsl.status;

import com.example.delivery.system.LocalSystem;
import io.gatling.javaapi.core.ScenarioBuilder;
import io.gatling.javaapi.core.Simulation;
import java.time.Duration;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

/** Ten times the expected peak of an evening, held long enough to see a trend. Compares the result with the SLO. */
public class SloSimulation extends Simulation {

    private static final int CUSTOMERS = 200;
    private static final double ORDERS_PER_SECOND = 20;
    private static final Duration RAMP = Duration.ofSeconds(10);
    private static final Duration HOLD = Duration.ofSeconds(30);

    private final LocalSystem system = LocalSystem.start(CUSTOMERS);

    // #region journey
    /** One order and ten looks at the tracking page: people read far more often than they write. */
    private final ScenarioBuilder customer = scenario("customer")
            .exec(session -> session
                    .set("token", system.token("customer" + ThreadLocalRandom.current().nextInt(CUSTOMERS)))
                    .set("key", UUID.randomUUID().toString()))
            .exec(http("place")
                    .post("/api/v1/deliveries")
                    .header("Authorization", "Bearer #{token}")
                    .header("Idempotency-Key", "#{key}")
                    .body(StringBody("""
                            {"zone": "HOAN_KIEM", "pickupAddress": "1 Hang Bai", "dropoffAddress": "2 Trang Tien"}
                            """))
                    .asJson()
                    .check(status().is(201), jsonPath("$.code").saveAs("code")))
            .pause(Duration.ofSeconds(1))
            .repeat(10).on(exec(http("track")
                    .get("/api/v1/tracking/#{code}")
                    .check(status().is(200))).pause(Duration.ofMillis(500)));
    // #endregion journey

    {
        // #region assertions
        setUp(customer.injectOpen(
                        rampUsersPerSec(1).to(ORDERS_PER_SECOND).during(RAMP),
                        constantUsersPerSec(ORDERS_PER_SECOND).during(HOLD)))
                .protocols(http.baseUrl(system.url()).shareConnections())
                .assertions(
                        global().failedRequests().percent().lte(0.1),
                        details("place").responseTime().percentile(99).lt(500),
                        details("track").responseTime().percentile(99).lt(300));
        // #endregion assertions
    }

    @Override
    public void after() {
        system.close();
    }
}
