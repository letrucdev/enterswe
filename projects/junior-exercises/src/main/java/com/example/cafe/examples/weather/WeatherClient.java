package com.example.cafe.examples.weather;

import java.util.OptionalDouble;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
public class WeatherClient {

    private static final Logger log = LoggerFactory.getLogger(WeatherClient.class);

    private final RestClient client;

    // #region client
    /** The timeouts come from {@code spring.http.clients}: the injected builder already carries them. */
    public WeatherClient(RestClient.Builder builder, @Value("${cafe.weather-url}") String url) {
        client = builder.baseUrl(url).build();
    }

    /** Empty when the service does not answer. A drink suggestion is not worth an error page. */
    public OptionalDouble temperatureIn(String city) {
        try {
            Weather weather = client.get()
                    .uri("/weather?city={city}", city)
                    .retrieve()
                    .body(Weather.class);
            return weather == null ? OptionalDouble.empty() : OptionalDouble.of(weather.temperature());
        } catch (RestClientException ex) {
            log.warn("Weather service failed: {}", ex.getClass().getSimpleName());
            return OptionalDouble.empty();
        }
    }
    // #endregion client

    record Weather(double temperature) {
    }
}
