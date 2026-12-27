package com.example.tickets.ordering;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

interface OrderRepository extends JpaRepository<TicketOrder, Long> {

    Optional<TicketOrder> findByIdAndCustomerId(Long id, String customerId);

    Optional<TicketOrder> findByCustomerIdAndIdempotencyKey(String customerId, UUID key);

    List<TicketOrder> findByCustomerIdAndIdLessThanOrderByIdDesc(String customerId, Long before, Limit limit);

    /** Waits for an expiry or a cancellation that is happening right now, then sees its result. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<TicketOrder> findWithLockById(Long id);

    @Query("""
            select coalesce(sum(o.quantity), 0)
            from TicketOrder o
            where o.customerId = :customerId
              and o.eventId = :eventId
              and o.status in (com.example.tickets.ordering.OrderStatus.PENDING,
                               com.example.tickets.ordering.OrderStatus.PAID)
            """)
    long countActiveTickets(String customerId, Long eventId);
}
