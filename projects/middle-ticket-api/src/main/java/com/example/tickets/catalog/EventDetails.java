package com.example.tickets.catalog;

import java.time.Instant;
import java.util.List;

record EventDetails(
        Long id,
        String name,
        String venue,
        Instant startsAt,
        Instant salesOpenAt,
        EventStatus status,
        List<TicketTypeDetails> ticketTypes) {

    static EventDetails of(Event event) {
        return new EventDetails(
                event.getId(),
                event.getName(),
                event.getVenue(),
                event.getStartsAt(),
                event.getSalesOpenAt(),
                event.getStatus(),
                event.getTicketTypes().stream()
                        .map(type -> new TicketTypeDetails(
                                type.getId(), type.getName(), type.getPrice(), type.getCapacity()))
                        .toList());
    }

    record TicketTypeDetails(Long id, String name, long price, int capacity) {
    }
}
