package com.example.cafe.examples.weather;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestToUriTemplate;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withException;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.net.SocketTimeoutException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.restclient.test.autoconfigure.RestClientTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;

// #region test
@RestClientTest({WeatherClient.class, DrinkSuggestion.class})
class WeatherClientTest {

    private static final String URL = "http://localhost:9090/weather?city={city}";

    @Autowired
    private DrinkSuggestion suggestion;

    @Autowired
    private MockRestServiceServer server;

    @Test
    void suggestsAColdDrinkOnAHotDay() {
        server.expect(requestToUriTemplate(URL, "Đà Nẵng"))
                .andRespond(withSuccess("{\"temperature\": 34.5}", MediaType.APPLICATION_JSON));

        assertThat(suggestion.forCity("Đà Nẵng")).isEqualTo("Trà đào đá");
    }

    @Test
    void stillSuggestsSomethingWhenTheServiceFails() {
        server.expect(requestToUriTemplate(URL, "Huế")).andRespond(withServerError());
        server.expect(requestToUriTemplate(URL, "Vinh")).andRespond(withException(new SocketTimeoutException()));

        assertThat(suggestion.forCity("Huế")).isEqualTo("Cà phê sữa");
        assertThat(suggestion.forCity("Vinh")).isEqualTo("Cà phê sữa");
    }
}
// #endregion test
