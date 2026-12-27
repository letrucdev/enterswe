package com.example.cafe.examples.supplier;

import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import java.time.Duration;
import java.util.Map;
import java.util.OptionalLong;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
class BeanPrices {

    private final RestClient supplier;
    private final Map<String, Long> lastKnown = new ConcurrentHashMap<>();

    BeanPrices(RestClient.Builder builder, @Value("${cafe.supplier-url}") String url) {
        this.supplier = builder.baseUrl(url).build();
    }

    // #region breaker
    /** Opens when half of the last 10 calls failed. After 5 seconds it lets 2 calls through to try again. */
    final CircuitBreaker breaker = CircuitBreaker.of("supplier", CircuitBreakerConfig.custom()
            .slidingWindowSize(10)
            .minimumNumberOfCalls(5)
            .failureRateThreshold(50)
            .waitDurationInOpenState(Duration.ofSeconds(5))
            .permittedNumberOfCallsInHalfOpenState(2)
            .build());

    /** Falls back to the last known price. Empty when there never was one. */
    OptionalLong priceOf(String bean) {
        try {
            long price = breaker.executeSupplier(() ->
                    supplier.get().uri("/beans/{bean}/price", bean).retrieve().body(Long.class));
            lastKnown.put(bean, price);
            return OptionalLong.of(price);
        } catch (CallNotPermittedException | RestClientException ex) {
            Long old = lastKnown.get(bean);
            return old == null ? OptionalLong.empty() : OptionalLong.of(old);
        }
    }
    // #endregion breaker
}
