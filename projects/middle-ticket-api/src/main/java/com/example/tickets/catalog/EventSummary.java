package com.example.tickets.catalog;

import java.time.Instant;

record EventSummary(Long id, String name, String venue, Instant startsAt) {
}
