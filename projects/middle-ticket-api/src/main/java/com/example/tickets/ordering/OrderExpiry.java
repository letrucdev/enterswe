package com.example.tickets.ordering;

import com.example.tickets.inventory.Inventory;
import com.example.tickets.shared.SqlTime;
import java.time.Clock;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class OrderExpiry {

    private final JdbcClient jdbc;
    private final Inventory inventory;
    private final OrderPolicy policy;
    private final Clock clock;

    OrderExpiry(JdbcClient jdbc, Inventory inventory, OrderPolicy policy, Clock clock) {
        this.jdbc = jdbc;
        this.inventory = inventory;
        this.policy = policy;
        this.clock = clock;
    }

    // #region expire
    /** Closes one batch and gives its seats back in the same transaction. */
    @Transactional
    public int expireBatch() {
        List<Freed> freed = jdbc.sql("""
                WITH closed AS (
                    UPDATE ticket_order
                    SET status = 'EXPIRED', version = version + 1
                    WHERE id IN (
                        SELECT id
                        FROM ticket_order
                        WHERE status = 'PENDING' AND expires_at <= :now
                        ORDER BY expires_at
                        LIMIT :batchSize
                        FOR UPDATE SKIP LOCKED)
                    RETURNING ticket_type_id, quantity)
                SELECT ticket_type_id, count(*) AS orders, sum(quantity) AS seats
                FROM closed
                GROUP BY ticket_type_id
                ORDER BY ticket_type_id
                """)
                .param("now", SqlTime.of(clock.instant()))
                .param("batchSize", policy.expiryBatchSize())
                .query(Freed.class)
                .list();
        // Always in the order of the id: two instances then never wait for each other in a circle.
        freed.forEach(type -> inventory.release(type.ticketTypeId(), type.seats()));
        return freed.stream().mapToInt(Freed::orders).sum();
    }
    // #endregion expire

    record Freed(Long ticketTypeId, int orders, int seats) {
    }
}
