package com.example.delivery.gateway;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.delivery.test.TestIssuer;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.time.Duration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.micrometer.tracing.test.autoconfigure.AutoConfigureTracing;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.DynamicPropertyRegistrar;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureTracing
@Import(GatewayIT.Backends.class)
class GatewayIT {

    private final HttpClient http = HttpClient.newHttpClient();

    @LocalServerPort
    private int port;

    @Autowired
    private TestIssuer issuer;

    @Autowired
    @Qualifier("orders")
    private Backend orders;

    @Autowired
    @Qualifier("dispatch")
    private Backend dispatch;

    @Autowired
    @Qualifier("tracking")
    private Backend tracking;

    @BeforeEach
    void reset() {
        orders.reset();
        dispatch.reset();
        tracking.reset();
    }

    @Test
    void everyPathHasItsService() throws Exception {
        assertThat(call("GET", "/api/v1/deliveries/1", issuer.token("an")).body()).isEqualTo("orders");
        assertThat(call("GET", "/api/v1/wallet", issuer.token("an")).body()).isEqualTo("orders");
        assertThat(call("GET", "/api/v1/couriers/me/job", issuer.token("courier1")).body()).isEqualTo("dispatch");
        assertThat(call("GET", "/api/v1/tracking/c0de", null).body()).isEqualTo("tracking");
    }

    @Test
    void theInsideOfTheSystemHasNoRoute() throws Exception {
        String operator = issuer.token("operator", "OPERATOR");

        assertThat(call("POST", "/api/v1/operations/dispatch-handover", operator).statusCode()).isEqualTo(404);
        assertThat(call("POST", "/api/v1/wallets/an/top-ups", operator).statusCode()).isEqualTo(404);
        assertThat(call("GET", "/actuator/prometheus", null).statusCode()).isEqualTo(404);
        assertThat(orders.received).isEmpty();
    }

    @Test
    void badTokensStopHere() throws Exception {
        assertThat(call("GET", "/api/v1/wallet", null).statusCode()).isEqualTo(401);
        assertThat(call("GET", "/api/v1/wallet", issuer.tokenForAnotherApplication("an")).statusCode()).isEqualTo(401);
        assertThat(orders.received).isEmpty();
    }

    @Test
    void theServiceGetsTheTokenAndTheTrace() throws Exception {
        String token = issuer.token("an");

        call("GET", "/api/v1/wallet", token);

        var headers = orders.received.getFirst().headers();
        assertThat(headers.get("Authorization")).containsExactly("Bearer " + token);
        assertThat(headers).containsKey("Traceparent");
    }

    // #region retry
    @Test
    void anOrderSurvivesABrokenConnection() throws Exception {
        orders.drop = 1;

        HttpResponse<String> answer = call("POST", "/api/v1/deliveries", issuer.token("an"));

        assertThat(answer.statusCode()).isEqualTo(200);
        assertThat(orders.received).hasSize(2).allMatch(request -> request.body().equals("{\"zone\": \"HOAN_KIEM\"}"));
    }

    @Test
    void anAnswerIsNeverRepeated() throws Exception {
        orders.status = 503;

        assertThat(call("POST", "/api/v1/deliveries", issuer.token("an")).statusCode()).isEqualTo(503);
        assertThat(orders.received).hasSize(1);
    }
    // #endregion retry

    @Test
    void aServiceThatHangsDoesNotHoldTheClient() throws Exception {
        orders.pause = Duration.ofSeconds(5);
        long start = System.nanoTime();

        HttpResponse<String> answer = call("GET", "/api/v1/wallet", issuer.token("an"));

        assertThat(answer.statusCode()).isEqualTo(504);
        assertThat(answer.body()).contains("UPSTREAM_TIMEOUT");
        assertThat(Duration.ofNanos(System.nanoTime() - start)).isLessThan(Duration.ofSeconds(4));
    }

    private HttpResponse<String> call(String method, String path, String token) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .header("Content-Type", "application/json")
                .method(method, method.equals("GET")
                        ? BodyPublishers.noBody()
                        : BodyPublishers.ofString("{\"zone\": \"HOAN_KIEM\"}"));
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        return http.send(request.build(), BodyHandlers.ofString());
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Backends {

        @Bean
        TestIssuer issuer() throws Exception {
            return new TestIssuer();
        }

        @Bean
        Backend orders() throws Exception {
            return new Backend("orders");
        }

        @Bean
        Backend dispatch() throws Exception {
            return new Backend("dispatch");
        }

        @Bean
        Backend tracking() throws Exception {
            return new Backend("tracking");
        }

        @Bean
        DynamicPropertyRegistrar addresses(
                TestIssuer issuer,
                @Qualifier("orders") Backend orders,
                @Qualifier("dispatch") Backend dispatch,
                @Qualifier("tracking") Backend tracking) {
            return registry -> {
                registry.add("OIDC_ISSUER", issuer::uri);
                registry.add("ORDER_URL", orders::url);
                registry.add("COURIERS_URL", dispatch::url);
                registry.add("TRACKING_URL", tracking::url);
            };
        }
    }
}
