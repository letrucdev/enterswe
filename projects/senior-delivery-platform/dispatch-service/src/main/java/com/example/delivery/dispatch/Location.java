package com.example.delivery.dispatch;

import java.time.Instant;

public record Location(double latitude, double longitude, Instant locatedAt) {
}
