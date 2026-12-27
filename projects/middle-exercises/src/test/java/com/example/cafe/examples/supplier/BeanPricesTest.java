package com.example.cafe.examples.supplier;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.ExpectedCount.times;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import io.github.resilience4j.circuitbreaker.CircuitBreaker.State;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class BeanPricesTest {

    private static final String URL = "http://supplier/beans/arabica/price";

    private final RestClient.Builder builder = RestClient.builder();
    private final MockRestServiceServer supplier = MockRestServiceServer.bindTo(builder).build();
    private final BeanPrices prices = new BeanPrices(builder, "http://supplier");

    // #region open
    @Test
    void afterManyErrorsTheSupplierIsLeftAlone() {
        supplier.expect(requestTo(URL)).andRespond(withSuccess("250000", MediaType.APPLICATION_JSON));
        // One success and four errors fill the minimum of 5 calls. A sixth request would fail this test.
        supplier.expect(times(4), requestTo(URL)).andRespond(withServerError());

        for (int i = 0; i < 20; i++) {
            assertThat(prices.priceOf("arabica")).hasValue(250_000);
        }

        assertThat(prices.breaker.getState()).isEqualTo(State.OPEN);
        supplier.verify();
    }
    // #endregion open

    @Test
    void anUnknownPriceStaysUnknown() {
        supplier.expect(requestTo(URL)).andRespond(withServerError());

        assertThat(prices.priceOf("arabica")).isEmpty();
    }
}
