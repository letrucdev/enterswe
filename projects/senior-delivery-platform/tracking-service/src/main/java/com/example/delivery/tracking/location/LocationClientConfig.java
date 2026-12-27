package com.example.delivery.tracking.location;

import com.example.delivery.dispatch.api.CourierLocationsGrpc;
import io.github.resilience4j.bulkhead.Bulkhead;
import io.github.resilience4j.bulkhead.BulkheadConfig;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import io.grpc.ManagedChannelBuilder;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.binder.MeterBinder;
import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.grpc.client.GrpcChannelBuilderCustomizer;
import org.springframework.grpc.client.ImportGrpcClients;
import org.springframework.grpc.client.interceptor.security.BearerTokenAuthenticationInterceptor;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.http.converter.FormHttpMessageConverter;
import org.springframework.security.oauth2.client.AuthorizedClientServiceOAuth2AuthorizedClientManager;
import org.springframework.security.oauth2.client.OAuth2AuthorizeRequest;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientProviderBuilder;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.endpoint.RestClientClientCredentialsTokenResponseClient;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.core.http.converter.OAuth2AccessTokenResponseHttpMessageConverter;
import org.springframework.security.oauth2.client.http.OAuth2ErrorResponseErrorHandler;
import org.springframework.web.client.RestClient;

@Configuration(proxyBeanMethods = false)
@ImportGrpcClients(target = LocationClientConfig.CHANNEL, types = CourierLocationsGrpc.CourierLocationsBlockingStub.class)
class LocationClientConfig {

    /** The address and the deadline are in application.yml under spring.grpc.client.channel.dispatch. */
    static final String CHANNEL = "dispatch";

    private static final int MAX_CONCURRENT_CALLS = 20;
    private static final Duration TOKEN_TIMEOUT = Duration.ofMillis(500);

    // #region limits
    /** More callers than this get an answer without a location at once, instead of a place in a queue. */
    @Bean
    Bulkhead locationBulkhead() {
        return Bulkhead.of(CHANNEL, BulkheadConfig.custom()
                .maxConcurrentCalls(MAX_CONCURRENT_CALLS)
                .maxWaitDuration(Duration.ZERO)
                .build());
    }

    /** After half of the last 20 calls failed, nobody waits for the deadline any more. One call in 5 s checks again. */
    @Bean
    CircuitBreaker locationCircuitBreaker() {
        return CircuitBreaker.of(CHANNEL, CircuitBreakerConfig.custom()
                .slidingWindowSize(20)
                .minimumNumberOfCalls(10)
                .failureRateThreshold(50)
                .waitDurationInOpenState(Duration.ofSeconds(5))
                .permittedNumberOfCallsInHalfOpenState(1)
                .build());
    }
    // #endregion limits

    @Bean
    MeterBinder locationCircuitState(CircuitBreaker circuitBreaker) {
        return registry -> Gauge.builder("tracking.location.circuit.open", circuitBreaker,
                        breaker -> breaker.getState() == CircuitBreaker.State.OPEN ? 1 : 0)
                .register(registry);
    }

    // #region token
    /** The token belongs to this service, not to the visitor. The manager keeps it until shortly before it expires. */
    @Bean
    <T extends ManagedChannelBuilder<T>> GrpcChannelBuilderCustomizer<T> dispatchToken(
            ClientRegistrationRepository registrations, OAuth2AuthorizedClientService clients) {
        var tokenClient = new RestClientClientCredentialsTokenResponseClient();
        tokenClient.setRestClient(tokenRestClient());
        var manager = new AuthorizedClientServiceOAuth2AuthorizedClientManager(registrations, clients);
        manager.setAuthorizedClientProvider(OAuth2AuthorizedClientProviderBuilder.builder()
                .clientCredentials(credentials -> credentials.accessTokenResponseClient(tokenClient))
                .build());
        OAuth2AuthorizeRequest request =
                OAuth2AuthorizeRequest.withClientRegistrationId(CHANNEL).principal("tracking-service").build();
        return GrpcChannelBuilderCustomizer.matching(CHANNEL, channel -> channel.intercept(
                new BearerTokenAuthenticationInterceptor(
                        () -> manager.authorize(request).getAccessToken().getTokenValue())));
    }
    // #endregion token

    /** The deadline of gRPC starts after the token is there, so fetching it needs a limit of its own. */
    private static RestClient tokenRestClient() {
        var requests = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(TOKEN_TIMEOUT).build());
        requests.setReadTimeout(TOKEN_TIMEOUT);
        return RestClient.builder()
                .requestFactory(requests)
                .configureMessageConverters(converters -> converters
                        .addCustomConverter(new FormHttpMessageConverter())
                        .addCustomConverter(new OAuth2AccessTokenResponseHttpMessageConverter()))
                .defaultStatusHandler(new OAuth2ErrorResponseErrorHandler())
                .build();
    }
}
