package com.example.tickets.payment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import com.sun.net.httpserver.HttpServer;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

class HttpPaymentGatewayTest {

    private final AtomicInteger calls = new AtomicInteger();
    private volatile int status = 200;
    private HttpServer server;
    private CircuitBreaker breaker;
    private HttpPaymentGateway gateway;

    @BeforeEach
    void startServer() throws Exception {
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/sessions", exchange -> {
            calls.incrementAndGet();
            byte[] body = "{\"paymentRef\": \"r-1\", \"payUrl\": \"https://pay.example.com/r-1\"}"
                    .getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(status, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        server.start();
        breaker = new PaymentConfig().paymentBreaker();
        gateway = new HttpPaymentGateway(
                RestClient.create("http://localhost:" + server.getAddress().getPort()), breaker);
    }

    @AfterEach
    void stopServer() {
        server.stop(0);
    }

    // #region open
    @Test
    void stopsCallingAGatewayThatKeepsFailing() {
        status = 500;
        for (int i = 0; i < 30; i++) {
            assertUnavailable();
        }

        assertThat(calls).hasValue(10);
        assertThat(breaker.getState()).isEqualTo(CircuitBreaker.State.OPEN);
    }

    @Test
    void returnsToNormalAfterThreeGoodAnswers() {
        breaker.transitionToOpenState();
        breaker.transitionToHalfOpenState();

        for (int i = 0; i < 3; i++) {
            assertThat(gateway.createSession(1L, 1000).paymentRef()).isEqualTo("r-1");
        }

        assertThat(breaker.getState()).isEqualTo(CircuitBreaker.State.CLOSED);
    }
    // #endregion open

    @Test
    void ourOwnMistakesDoNotOpenTheBreaker() {
        status = 400;
        for (int i = 0; i < 30; i++) {
            assertUnavailable();
        }

        assertThat(calls).hasValue(30);
    }

    private void assertUnavailable() {
        assertThatThrownBy(() -> gateway.createSession(1L, 1000))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.code()).isEqualTo(ErrorCode.PAYMENT_UNAVAILABLE));
    }
}
