package com.example.cafe.examples.sales;

import java.util.UUID;

/** The id stays the same when the message is sent again. That is how a consumer recognises a repeat. */
public record SalePaid(UUID id, String branch, String bean, int grams, long amount) {
}
