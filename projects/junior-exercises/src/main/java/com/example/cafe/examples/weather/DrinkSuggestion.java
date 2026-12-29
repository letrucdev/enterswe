package com.example.cafe.examples.weather;

import org.springframework.stereotype.Component;

@Component
public class DrinkSuggestion {

    private static final double HOT_FROM_DEGREES = 30;

    private final WeatherClient weather;

    public DrinkSuggestion(WeatherClient weather) {
        this.weather = weather;
    }

    // #region fallback
    public String forCity(String city) {
        return weather.temperatureIn(city).stream()
                .mapToObj(degrees -> degrees >= HOT_FROM_DEGREES ? "Iced peach tea" : "Hot coffee")
                .findFirst()
                .orElse("Milk coffee");
    }
    // #endregion fallback
}
