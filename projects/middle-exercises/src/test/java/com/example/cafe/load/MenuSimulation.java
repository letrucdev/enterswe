package com.example.cafe.load;

import static io.gatling.javaapi.core.CoreDsl.constantUsersPerSec;
import static io.gatling.javaapi.core.CoreDsl.rampUsersPerSec;
import static io.gatling.javaapi.core.CoreDsl.scenario;
import static io.gatling.javaapi.core.CoreDsl.slo;
import static io.gatling.javaapi.http.HttpDsl.http;
import static io.gatling.javaapi.http.HttpDsl.status;

import io.gatling.javaapi.core.PopulationBuilder;
import io.gatling.javaapi.core.Simulation;
import java.time.Duration;

/** Asks for one drink with and without the cache, one after the other so they do not disturb each other. */
public class MenuSimulation extends Simulation {

    private static final String BASE = System.getProperty("baseUrl", "http://localhost:8080");
    private static final int PER_SECOND = Integer.getInteger("perSecond", 500);

    // #region simulation
    {
        setUp(load("cached", "/drinks/1").andThen(load("uncached", "/drinks/1/uncached")))
                // One connection for each user would use up the ports of this machine.
                .protocols(http.baseUrl(BASE).shareConnections())
                .slos(
                        slo.requests().errorCount().is(0),
                        slo.request("cached").responseTime().percentile(95).lt(50),
                        slo.request("uncached").responseTime().percentile(95).lt(50));
    }

    private static PopulationBuilder load(String name, String path) {
        return scenario(name)
                .exec(http(name).get(path).check(status().is(200)))
                .injectOpen(
                        rampUsersPerSec(1).to(PER_SECOND).during(Duration.ofSeconds(5)),
                        constantUsersPerSec(PER_SECOND).during(Duration.ofSeconds(10)));
    }
    // #endregion simulation
}
