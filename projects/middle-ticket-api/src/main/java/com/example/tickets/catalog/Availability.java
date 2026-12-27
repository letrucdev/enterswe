package com.example.tickets.catalog;

import java.util.List;

/** For display only. The sale itself always asks the database. */
record Availability(List<Remaining> ticketTypes) {

    record Remaining(Long ticketTypeId, int available) {
    }
}
