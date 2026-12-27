package com.example.cafe.load;

import static io.gatling.javaapi.core.CoreDsl.constantUsersPerSec;
import static io.gatling.javaapi.core.CoreDsl.rampUsersPerSec;
import static io.gatling.javaapi.core.CoreDsl.scenario;
import static io.gatling.javaapi.core.CoreDsl.slo;
import static io.gatling.javaapi.http.HttpDsl.http;
import static io.gatling.javaapi.http.HttpDsl.status;

import io.gatling.javaapi.core.ScenarioBuilder;
import io.gatling.javaapi.core.Simulation;
import java.time.Duration;

/** Reads far back in the sale history. -Dkeyset=true uses the endpoint without an offset. */
public class SalesSimulation extends Simulation {

    private static final String BASE = System.getProperty("baseUrl", "http://localhost:8080");
    private static final boolean KEYSET = Boolean.getBoolean("keyset");
    private static final int PER_SECOND = Integer.getInteger("perSecond", 100);

    // #region simulation
    private final ScenarioBuilder readers = scenario("Old sales")
            .exec(http("sales")
                    .get(KEYSET
                            ? "/sales?branch=q1&id=0&paidAt=2026-03-01T00:00:00Z"
                            : "/sales/pages/7500?branch=q1")
                    .check(status().is(200)));

    {
        setUp(readers.injectOpen(
                        // The JVM needs some seconds to compile the hot code.
                        rampUsersPerSec(1).to(PER_SECOND).during(Duration.ofSeconds(5)),
                        constantUsersPerSec(PER_SECOND).during(Duration.ofSeconds(15))))
                // One connection for each user would use up the ports of this machine.
                .protocols(http.baseUrl(BASE).shareConnections())
                .slos(
                        slo.requests().errorCount().is(0),
                        slo.request("sales").responseTime().percentile(95).lt(100));
    }
    // #endregion simulation
}
