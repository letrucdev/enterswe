package com.example.cafe.examples.outbox;

import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class PickupService {

    private final JdbcClient jdbc;
    private final Outbox outbox;

    PickupService(JdbcClient jdbc, Outbox outbox) {
        this.jdbc = jdbc;
        this.outbox = outbox;
    }

    // #region place
    /** One transaction: both rows, or none. */
    @Transactional
    public long place(String branch, String drink) {
        long id = jdbc.sql("INSERT INTO pickup_order (branch, drink) VALUES (?, ?) RETURNING id")
                .params(branch, drink)
                .query(Long.class)
                .single();
        outbox.add("pickups", id, new PickupPlaced(UUID.randomUUID(), id, branch, drink));
        return id;
    }
    // #endregion place

    record PickupPlaced(UUID id, long orderId, String branch, String drink) {
    }
}
