package com.example.cafe.pricefeed;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

// #region event
/**
 * Version 1 had only drink and price. Messages of that time are still in Kafka and mean dong.
 *
 * <p>A new field needs a value for old messages. A field nobody knows here is ignored, because the sender may be newer.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record PriceChanged(
        @JsonProperty(required = true) String drink, @JsonProperty(required = true) long price, String currency) {

    private static final String DEFAULT_CURRENCY = "VND";

    public PriceChanged {
        if (currency == null) {
            currency = DEFAULT_CURRENCY;
        }
    }
}
// #endregion event
