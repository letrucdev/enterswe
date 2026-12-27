package com.example.tickets.ordering;

import java.time.Instant;

record OrderResponse(
        Long id,
        OrderStatus status,
        Long eventId,
        Long ticketTypeId,
        int quantity,
        long total,
        Instant expiresAt) {

    static OrderResponse of(TicketOrder order) {
        return new OrderResponse(
                order.getId(),
                order.getStatus(),
                order.getEventId(),
                order.getTicketTypeId(),
                order.getQuantity(),
                order.total(),
                order.getExpiresAt());
    }
}
