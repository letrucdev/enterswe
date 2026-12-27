package com.example.tickets.ordering;

import com.example.tickets.catalog.TicketOffer;
import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Version;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

/** Aggregate root. Points at the event and the ticket type by id, because they belong to another module. */
@Entity
class TicketOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 64)
    private String customerId;

    @Column(nullable = false)
    private Long eventId;

    @Column(nullable = false)
    private Long ticketTypeId;

    private int quantity;

    private long unitPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private OrderStatus status = OrderStatus.PENDING;

    @Column(nullable = false)
    private UUID idempotencyKey;

    @Column(nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private Instant createdAt;

    @Version
    private int version;

    protected TicketOrder() {
        // Required by JPA.
    }

    TicketOrder(String customerId, UUID idempotencyKey, TicketOffer offer, int quantity, Instant now, Duration hold) {
        this.customerId = customerId;
        this.idempotencyKey = idempotencyKey;
        this.eventId = offer.eventId();
        this.ticketTypeId = offer.ticketTypeId();
        this.unitPrice = offer.price();
        this.quantity = quantity;
        this.createdAt = now;
        this.expiresAt = now.plus(hold);
    }

    // #region states
    void cancel() {
        requirePending();
        status = OrderStatus.CANCELLED;
    }

    /**
     * Money arrived. An order still pending keeps its seats, even some seconds after its time. A closed one gave them
     * away, so the money goes back (BR-11).
     *
     * @return whether the order is now paid
     */
    boolean acceptPayment() {
        switch (status) {
            case PENDING -> status = OrderStatus.PAID;
            case EXPIRED, CANCELLED -> status = OrderStatus.REFUND_DUE;
            case PAID, REFUND_DUE, REFUNDED -> throw new IllegalStateException(
                    "Order " + id + " was paid twice, status " + status);
        }
        return status == OrderStatus.PAID;
    }

    void refunded() {
        status = OrderStatus.REFUNDED;
    }

    void requirePending() {
        if (status != OrderStatus.PENDING) {
            throw new BusinessException(ErrorCode.ORDER_CLOSED);
        }
    }
    // #endregion states

    boolean isSameRequest(PlaceOrderRequest request) {
        return ticketTypeId.equals(request.ticketTypeId()) && quantity == request.quantity();
    }

    long total() {
        return Math.multiplyExact(unitPrice, quantity);
    }

    Long getId() {
        return id;
    }

    String getCustomerId() {
        return customerId;
    }

    Long getEventId() {
        return eventId;
    }

    Long getTicketTypeId() {
        return ticketTypeId;
    }

    int getQuantity() {
        return quantity;
    }

    OrderStatus getStatus() {
        return status;
    }

    Instant getExpiresAt() {
        return expiresAt;
    }
}
