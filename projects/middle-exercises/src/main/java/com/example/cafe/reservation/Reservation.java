package com.example.cafe.reservation;

import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;

@Embeddable
record Reservation(String guest, @Embedded TimeWindow window) {
}
