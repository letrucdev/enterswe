package com.example.cafe;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.micrometer.tracing.test.autoconfigure.AutoConfigureTracing;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.cache.CacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTracing
@Import({ContainerInfrastructure.class, LocalInfrastructure.class, IntegrationTest.Issuer.class})
public abstract class IntegrationTest {

    @Autowired
    protected MockMvcTester mvc;

    @Autowired
    protected JdbcClient jdbc;

    @Autowired
    protected TestIssuer issuer;

    @Autowired
    protected TransactionTemplate transaction;

    @Autowired
    private CacheManager caches;

    @BeforeEach
    void reset() {
        jdbc.sql("""
                TRUNCATE profile, tab, tab_line, cafe_table, reservation, drink, branch_hours, sale, recipe, review,
                         wallet, brew_job, barista, branch_total, bean_stock, processed_message, pickup_order,
                         outbox_message, member, coupon RESTART IDENTITY
                """).update();
        clearCaches();
    }

    protected void clearCaches() {
        caches.getCacheNames().forEach(name -> caches.getCache(name).clear());
    }

    /** Starts all calls at the same moment and waits for their results. */
    protected static <T> List<T> together(List<Callable<T>> calls) throws Exception {
        CountDownLatch start = new CountDownLatch(1);
        try (ExecutorService threads = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<T>> futures = new ArrayList<>();
            for (Callable<T> call : calls) {
                futures.add(threads.submit(() -> {
                    start.await();
                    return call.call();
                }));
            }
            start.countDown();
            List<T> results = new ArrayList<>();
            for (Future<T> future : futures) {
                results.add(future.get());
            }
            return results;
        }
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Issuer {

        @Bean
        TestIssuer testIssuer() throws Exception {
            return new TestIssuer();
        }

        @Bean
        DynamicPropertyRegistrar issuerAddress(TestIssuer issuer) {
            return registry -> registry.add("spring.security.oauth2.resourceserver.jwt.issuer-uri", issuer::uri);
        }
    }
}
