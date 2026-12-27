package com.example.cafe.examples.tab;

import jakarta.persistence.Embeddable;

// #region money
/** Whole đồng. Two amounts with the same number are the same thing, so a record fits. */
@Embeddable
public record Money(long amount) {

    public static final Money ZERO = new Money(0);

    public Money {
        if (amount < 0) {
            throw new IllegalArgumentException("Money must not be negative");
        }
    }

    public Money plus(Money other) {
        return new Money(Math.addExact(amount, other.amount));
    }

    public Money times(int quantity) {
        return new Money(Math.multiplyExact(amount, quantity));
    }
}
// #endregion money
