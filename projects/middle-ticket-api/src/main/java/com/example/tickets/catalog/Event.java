package com.example.tickets.catalog;

import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** Aggregate root: ticket types are added and read only through their event. */
@Entity
class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 64)
    private String organizerId;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, length = 200)
    private String venue;

    @Column(nullable = false)
    private Instant startsAt;

    @Column(nullable = false)
    private Instant salesOpenAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private EventStatus status = EventStatus.DRAFT;

    @OneToMany(mappedBy = "event", cascade = CascadeType.PERSIST)
    @OrderBy("id")
    private List<TicketType> ticketTypes = new ArrayList<>();

    protected Event() {
        // Required by JPA.
    }

    Event(String organizerId, String name, String venue, Instant startsAt, Instant salesOpenAt, Instant now) {
        if (!startsAt.isAfter(now) || !salesOpenAt.isBefore(startsAt)) {
            throw new BusinessException(ErrorCode.EVENT_TIME_INVALID);
        }
        this.organizerId = organizerId;
        this.name = name;
        this.venue = venue;
        this.startsAt = startsAt;
        this.salesOpenAt = salesOpenAt;
    }

    void addTicketType(String typeName, long price, int capacity) {
        ticketTypes.add(new TicketType(this, typeName, price, capacity));
    }

    void publish() {
        if (status == EventStatus.PUBLISHED) {
            throw new BusinessException(ErrorCode.EVENT_PUBLISHED);
        }
        status = EventStatus.PUBLISHED;
    }

    void describe(String newName, String newVenue) {
        name = newName;
        venue = newVenue;
    }

    Long getId() {
        return id;
    }

    String getName() {
        return name;
    }

    String getVenue() {
        return venue;
    }

    Instant getStartsAt() {
        return startsAt;
    }

    Instant getSalesOpenAt() {
        return salesOpenAt;
    }

    EventStatus getStatus() {
        return status;
    }

    List<TicketType> getTicketTypes() {
        return List.copyOf(ticketTypes);
    }
}
