package com.example.tickets.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
class TicketType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Column(nullable = false, length = 100)
    private String name;

    private long price;

    private int capacity;

    protected TicketType() {
        // Required by JPA.
    }

    TicketType(Event event, String name, long price, int capacity) {
        this.event = event;
        this.name = name;
        this.price = price;
        this.capacity = capacity;
    }

    Long getId() {
        return id;
    }

    Event getEvent() {
        return event;
    }

    String getName() {
        return name;
    }

    long getPrice() {
        return price;
    }

    int getCapacity() {
        return capacity;
    }
}
