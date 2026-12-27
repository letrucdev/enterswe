package com.example.tickets.payment;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

@Configuration(proxyBeanMethods = false)
class PaymentConfig {

    private static final Logger log = LoggerFactory.getLogger(PaymentConfig.class);

    // #region breaker
    @Bean
    CircuitBreaker paymentBreaker() {
        CircuitBreaker breaker = CircuitBreaker.of("payment-gateway", CircuitBreakerConfig.custom()
                .slidingWindowSize(20)
                .minimumNumberOfCalls(10)
                .failureRateThreshold(50)
                // Slow answers hurt as much as errors: they keep the buyer and the connection waiting.
                .slowCallDurationThreshold(Duration.ofMillis(1500))
                .slowCallRateThreshold(80)
                .waitDurationInOpenState(Duration.ofSeconds(10))
                .permittedNumberOfCallsInHalfOpenState(3)
                // A 4xx is our mistake. The gateway is fine.
                .ignoreExceptions(HttpClientErrorException.class)
                .build());
        breaker.getEventPublisher()
                .onStateTransition(event -> log.warn("Payment gateway breaker: {}", event.getStateTransition()));
        return breaker;
    }
    // #endregion breaker

    /** The injected builder already carries the timeouts of {@code spring.http.clients}. */
    @Bean
    PaymentGateway paymentGateway(PaymentProperties properties, RestClient.Builder builder, CircuitBreaker breaker) {
        return properties.hasGateway()
                ? new HttpPaymentGateway(builder.baseUrl(properties.gatewayUrl()).build(), breaker)
                : new FakePaymentGateway();
    }
}
