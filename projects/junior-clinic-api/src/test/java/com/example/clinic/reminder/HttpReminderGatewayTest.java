package com.example.clinic.reminder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;
import java.util.function.Consumer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.http.client.autoconfigure.HttpClientAutoConfiguration;
import org.springframework.boot.http.client.autoconfigure.imperative.ImperativeHttpClientAutoConfiguration;
import org.springframework.boot.http.converter.autoconfigure.HttpMessageConvertersAutoConfiguration;
import org.springframework.boot.jackson.autoconfigure.JacksonAutoConfiguration;
import org.springframework.boot.restclient.autoconfigure.RestClientAutoConfiguration;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.resilience.annotation.EnableResilientMethods;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;

/** Talks to a real HTTP server, because a timeout cannot be seen with a mocked client. */
class HttpReminderGatewayTest {

    private static final Reminder REMINDER =
            new Reminder(7L, 1, "patient@example.com", Instant.parse("2027-03-02T02:00:00Z"));

    private final Deque<Integer> statuses = new ArrayDeque<>();
    private final List<String> bodies = new CopyOnWriteArrayList<>();
    private final List<String> keys = new CopyOnWriteArrayList<>();
    private volatile Duration delay = Duration.ZERO;
    private HttpServer server;

    @BeforeEach
    void startServer() throws IOException {
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.createContext("/messages", exchange -> {
            bodies.add(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            keys.add(exchange.getRequestHeaders().getFirst("Idempotency-Key"));
            try {
                Thread.sleep(delay);
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
            }
            exchange.sendResponseHeaders(statuses.isEmpty() ? 202 : statuses.pop(), -1);
            exchange.close();
        });
        server.start();
    }

    @AfterEach
    void stopServer() {
        server.stop(0);
    }

    @Test
    void sendsTheTimeAtTheClinic() {
        withGateway(gateway -> gateway.send(REMINDER));

        assertThat(bodies).singleElement().asString().contains("patient@example.com", "09:00 ngày 02/03/2027");
    }

    @Test
    void retriesAServerErrorWithTheSameKey() {
        statuses.addAll(List.of(503, 503));

        withGateway(gateway -> gateway.send(REMINDER));

        assertThat(keys).hasSize(3).containsOnly("appointment-7-1803952800");
    }

    @Test
    void doesNotRetryAClientError() {
        statuses.add(400);

        withGateway(gateway -> assertThatThrownBy(() -> gateway.send(REMINDER))
                .isInstanceOf(HttpClientErrorException.class));

        assertThat(keys).hasSize(1);
    }

    @Test
    void givesUpOnASlowServer() {
        delay = Duration.ofSeconds(2);

        withGateway(gateway -> assertThatThrownBy(() -> gateway.send(REMINDER))
                .isInstanceOf(ResourceAccessException.class));

        assertThat(keys).hasSize(3);
    }

    private void withGateway(Consumer<ReminderGateway> test) {
        new ApplicationContextRunner()
                .withConfiguration(AutoConfigurations.of(
                        HttpClientAutoConfiguration.class,
                        ImperativeHttpClientAutoConfiguration.class,
                        JacksonAutoConfiguration.class,
                        HttpMessageConvertersAutoConfiguration.class,
                        RestClientAutoConfiguration.class))
                .withUserConfiguration(TestConfig.class)
                .withPropertyValues("spring.http.clients.read-timeout=200ms", "test.port=" + server.getAddress().getPort())
                .run(context -> test.accept(context.getBean(ReminderGateway.class)));
    }

    @Configuration(proxyBeanMethods = false)
    @EnableResilientMethods
    @Import(ReminderConfig.class)
    static class TestConfig {

        @Bean
        Clock clock() {
            return Clock.system(ZoneId.of("Asia/Ho_Chi_Minh"));
        }

        @Bean
        ReminderProperties properties(@Value("${test.port}") int port) {
            return new ReminderProperties(50, "http://localhost:" + port);
        }
    }
}
