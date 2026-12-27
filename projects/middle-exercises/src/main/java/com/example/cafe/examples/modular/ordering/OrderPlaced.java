package com.example.cafe.examples.modular.ordering;

/** Part of the public side of this module: other modules may listen to it. */
public record OrderPlaced(String customer, String drink, int quantity) {
}
