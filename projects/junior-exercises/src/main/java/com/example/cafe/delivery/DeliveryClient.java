package com.example.cafe.delivery;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

@Component
public class DeliveryClient {

    private final RestClient client;

    public DeliveryClient(RestClient.Builder builder, @Value("${cafe.delivery-url}") String url) {
        client = builder.baseUrl(url).build();
    }

    /** Asking for a price changes nothing over there, so asking again is safe. */
    @Retryable(
            includes = {HttpServerErrorException.class, ResourceAccessException.class},
            maxRetries = 2,
            delay = 50)
    public long quote(String district) {
        return client.get()
                .uri("/quotes?district={district}", district)
                .retrieve()
                .onStatus(HttpStatus.NOT_FOUND::isSameCodeAs, (request, response) -> {
                    throw new DistrictNotServedException(district);
                })
                .body(Quote.class)
                .fee();
    }

    record Quote(long fee) {
    }
}
