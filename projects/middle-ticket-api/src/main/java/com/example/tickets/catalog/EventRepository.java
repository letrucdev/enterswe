package com.example.tickets.catalog;

import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface EventRepository extends JpaRepository<Event, Long> {

    @EntityGraph(attributePaths = "ticketTypes")
    Optional<Event> findByIdAndOrganizerId(Long id, String organizerId);

    @EntityGraph(attributePaths = "ticketTypes")
    Optional<Event> findByIdAndStatus(Long id, EventStatus status);
}
