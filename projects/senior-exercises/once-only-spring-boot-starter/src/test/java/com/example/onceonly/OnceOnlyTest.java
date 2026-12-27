package com.example.onceonly;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.boot.test.context.runner.WebApplicationContextRunner;
import org.springframework.boot.webmvc.autoconfigure.WebMvcAutoConfiguration;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.server.ResponseStatusException;

class OnceOnlyTest {

    private final WebApplicationContextRunner runner = new WebApplicationContextRunner()
            .withConfiguration(
                    AutoConfigurations.of(WebMvcAutoConfiguration.class, OnceOnlyAutoConfiguration.class))
            .withClassLoader(new FilteredClassLoader(JdbcClient.class));

    // #region behaviour
    @Test
    void theSecondRequestWithTheSameKeyIsRefused() {
        withMemory().run(context -> {
            MockMvcTester mvc = tester(context.getSourceApplicationContext());

            assertThat(mvc.post().uri("/pay").header("Idempotency-Key", "k-1")).hasStatusOk();
            assertThat(mvc.post().uri("/pay").header("Idempotency-Key", "k-1")).hasStatus(HttpStatus.CONFLICT);
            assertThat(mvc.post().uri("/pay").header("Idempotency-Key", "k-2")).hasStatusOk();
            assertThat(mvc.post().uri("/pay")).hasStatus(HttpStatus.BAD_REQUEST);
            assertThat(mvc.post().uri("/free")).hasStatusOk();
        });
    }

    @Test
    void aFailedRequestMayBeSentAgain() {
        withMemory().run(context -> {
            MockMvcTester mvc = tester(context.getSourceApplicationContext());

            assertThat(mvc.post().uri("/fail").header("Idempotency-Key", "k-1")).hasStatus(503);
            assertThat(mvc.post().uri("/fail").header("Idempotency-Key", "k-1")).hasStatus(503);
        });
    }

    /** Spring MVC asks the interceptor a second time when the result of an asynchronous method is ready. */
    @Test
    void anAsynchronousMethodRunsOnceToo() {
        withMemory().run(context -> {
            MockMvcTester mvc = tester(context.getSourceApplicationContext());

            assertThat(mvc.post().uri("/later").header("Idempotency-Key", "k-1")).hasStatusOk();
            assertThat(mvc.post().uri("/later").header("Idempotency-Key", "k-1")).hasStatus(HttpStatus.CONFLICT);
        });
    }

    @Test
    void anAnnotationThatProtectsNothingStopsTheStart() {
        runner.run(context -> assertThat(context).hasFailed());
    }
    // #endregion behaviour

    private WebApplicationContextRunner withMemory() {
        return runner.withBean(SeenKeys.class, Memory::new).withBean(Payments.class);
    }

    private static MockMvcTester tester(WebApplicationContext context) {
        return MockMvcTester.from(context);
    }

    static class Memory implements SeenKeys {

        private final Set<String> keys = ConcurrentHashMap.newKeySet();

        @Override
        public boolean take(String key) {
            return keys.add(key);
        }

        @Override
        public void giveBack(String key) {
            keys.remove(key);
        }
    }

    @RestController
    static class Payments {

        @OnceOnly
        @PostMapping("/pay")
        void pay() {
        }

        @OnceOnly
        @PostMapping("/later")
        CompletableFuture<String> later() {
            return CompletableFuture.supplyAsync(() -> "paid");
        }

        @PostMapping("/free")
        void free() {
        }

        @OnceOnly
        @PostMapping("/fail")
        void fail() {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
}
