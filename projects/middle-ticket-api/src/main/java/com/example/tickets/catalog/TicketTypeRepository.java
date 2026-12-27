package com.example.tickets.catalog;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface TicketTypeRepository extends JpaRepository<TicketType, Long> {

    @Query("""
            select new com.example.tickets.catalog.TicketOffer(t.id, e.id, t.price, e.salesOpenAt, e.startsAt)
            from TicketType t
            join t.event e
            where t.id = :id and e.status = com.example.tickets.catalog.EventStatus.PUBLISHED
            """)
    Optional<TicketOffer> findOffer(Long id);
}
