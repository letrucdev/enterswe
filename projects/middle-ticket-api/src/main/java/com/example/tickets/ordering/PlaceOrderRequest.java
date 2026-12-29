package com.example.tickets.ordering;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

record PlaceOrderRequest(
        @NotNull(message = "Ticket type is required") Long ticketTypeId,
        @Min(value = 1, message = "At least 1 ticket is needed") int quantity) {
}
