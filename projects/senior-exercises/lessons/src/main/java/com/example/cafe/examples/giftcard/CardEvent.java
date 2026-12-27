package com.example.cafe.examples.giftcard;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

// #region events
/** What happened to a gift card. Facts are never changed or deleted, a mistake gets a new fact. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
    @JsonSubTypes.Type(value = CardEvent.Issued.class, name = "Issued"),
    @JsonSubTypes.Type(value = CardEvent.Spent.class, name = "Spent"),
    @JsonSubTypes.Type(value = CardEvent.Refunded.class, name = "Refunded")
})
public sealed interface CardEvent {

    record Issued(long amount) implements CardEvent {
    }

    record Spent(long amount, String receipt) implements CardEvent {
    }

    record Refunded(long amount, String receipt) implements CardEvent {
    }
}
// #endregion events
