package com.example.cafe.delivery;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.ExpectedCount.once;
import static org.springframework.test.web.client.ExpectedCount.times;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestToUriTemplate;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withResourceNotFound;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.example.cafe.BackgroundConfig;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.restclient.test.autoconfigure.RestClientTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.HttpServerErrorException;

@RestClientTest(DeliveryClient.class)
@Import(BackgroundConfig.class)
class DeliveryClientTest {

    private static final String URL = "http://localhost:9091/quotes?district={district}";

    @Autowired
    private DeliveryClient client;

    @Autowired
    private MockRestServiceServer server;

    @AfterEach
    void everyExpectedCallHappened() {
        server.verify();
    }

    @Test
    void succeedsOnTheThirdTry() {
        server.expect(times(2), requestToUriTemplate(URL, "District 3")).andRespond(withServerError());
        server.expect(once(), requestToUriTemplate(URL, "District 3"))
                .andRespond(withSuccess("{\"fee\": 15000}", MediaType.APPLICATION_JSON));

        assertThat(client.quote("District 3")).isEqualTo(15_000);
    }

    @Test
    void givesUpAfterThreeTries() {
        server.expect(times(3), requestToUriTemplate(URL, "District 3")).andRespond(withServerError());

        assertThatThrownBy(() -> client.quote("District 3")).isInstanceOf(HttpServerErrorException.class);
    }

    @Test
    void doesNotRetryADistrictThatIsNotServed() {
        server.expect(once(), requestToUriTemplate(URL, "Can Gio")).andRespond(withResourceNotFound());

        assertThatThrownBy(() -> client.quote("Can Gio")).isInstanceOf(DistrictNotServedException.class);
    }
}
