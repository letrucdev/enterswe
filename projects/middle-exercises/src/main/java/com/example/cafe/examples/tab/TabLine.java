package com.example.cafe.examples.tab;

import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;

@Embeddable
record TabLine(
        String drink,
        @Embedded @AttributeOverride(name = "amount", column = @Column(name = "price")) Money price,
        int quantity) {

    TabLine {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be positive");
        }
    }

    Money total() {
        return price.times(quantity);
    }
}
