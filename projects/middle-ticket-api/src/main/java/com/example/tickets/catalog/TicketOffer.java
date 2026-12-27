package com.example.tickets.catalog;

import java.time.Instant;

/** What ordering needs to know about a ticket type. */
public record TicketOffer(Long ticketTypeId, Long eventId, long price, Instant salesOpenAt, Instant startsAt) {

    public boolean isOnSale(Instant now) {
        return !now.isBefore(salesOpenAt) && now.isBefore(startsAt);
    }
}
