package com.example.tickets.ticketing;

import com.example.tickets.ticketing.Tickets.Ticket;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
class TicketController {

    private final Tickets tickets;

    TicketController(Tickets tickets) {
        this.tickets = tickets;
    }

    /** Empty until the payment has arrived. Someone else's order looks the same. */
    @GetMapping("/api/v1/orders/{orderId}/tickets")
    List<Ticket> find(@AuthenticationPrincipal Jwt user, @PathVariable Long orderId) {
        return tickets.find(orderId, user.getSubject());
    }
}
