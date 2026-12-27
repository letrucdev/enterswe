package com.example.tickets.catalog;

import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import org.springframework.stereotype.Component;

/** The only door of this module for other modules. */
@Component
public class Catalog {

    private final TicketTypeRepository ticketTypes;

    Catalog(TicketTypeRepository ticketTypes) {
        this.ticketTypes = ticketTypes;
    }

    public TicketOffer requireOffer(Long ticketTypeId) {
        return ticketTypes.findOffer(ticketTypeId)
                .orElseThrow(() -> new BusinessException(ErrorCode.TICKET_TYPE_NOT_FOUND));
    }
}
