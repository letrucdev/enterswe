package com.example.cafe.examples.sales;

import java.time.Instant;

/** The only thing other modules know about a sale. */
public record SaleClosed(String receipt, long amount, Instant closedAt) {
}
