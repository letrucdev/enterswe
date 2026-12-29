package com.example.tickets.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

record EventRequest(
        @NotBlank(message = "Event name is required") @Size(max = 200, message = "Name can have at most 200 characters")
        String name,
        @NotBlank(message = "Venue is required") @Size(max = 200, message = "Venue can have at most 200 characters")
        String venue,
        @NotNull(message = "Start time is required") Instant startsAt,
        @NotNull(message = "Sales opening time is required") Instant salesOpenAt,
        @NotNull(message = "Ticket types are required")
        @Size(min = 1, max = 10, message = "Between 1 and 10 ticket types are needed")
        List<@Valid TicketTypeRequest> ticketTypes) {

    record TicketTypeRequest(
            @NotBlank(message = "Ticket type name is required")
            @Size(max = 100, message = "Name can have at most 100 characters")
            String name,
            @Min(value = 1000, message = "The price is at least 1,000 VND") long price,
            @Min(value = 1, message = "At least 1 ticket is needed")
            @Max(value = 100_000, message = "At most 100,000 tickets")
            int capacity) {
    }
}
