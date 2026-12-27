package com.example.delivery.order.legacy;

import com.example.delivery.order.Deliveries;
import com.example.delivery.order.Delivery;
import java.time.Clock;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnLegacyDispatch
public class LegacyAssigner {

    /** The same number the old application uses. Both run side by side during the first step. */
    private static final long LOCK_ID = 4_201;

    private final JdbcClient jdbc;
    private final DispatchOwner owner;
    private final Deliveries deliveries;
    private final Clock clock;

    LegacyAssigner(JdbcClient jdbc, DispatchOwner owner, Deliveries deliveries, Clock clock) {
        this.jdbc = jdbc;
        this.owner = owner;
        this.deliveries = deliveries;
        this.clock = clock;
    }

    @Scheduled(fixedDelayString = "1s")
    @Transactional
    public void run() {
        if (jdbc.sql("SELECT pg_try_advisory_xact_lock(?)").param(LOCK_ID).query(Boolean.class).single()
                && owner.isLocal()) {
            deliveries.placed().forEach(this::assign);
        }
    }

    private void assign(Delivery delivery) {
        jdbc.sql("""
                SELECT c.id, c.name FROM courier c
                WHERE c.zone = ? AND c.online
                  AND NOT EXISTS (
                      SELECT 1 FROM delivery d WHERE d.courier_id = c.id AND d.status IN ('ASSIGNED', 'PICKED_UP'))
                ORDER BY c.id
                LIMIT 1
                FOR UPDATE SKIP LOCKED
                """)
                .param(delivery.zone())
                .query(FreeCourier.class)
                .optional()
                .ifPresent(courier -> deliveries.assign(delivery.id(), courier.id(), courier.name(), clock.instant()));
    }

    record FreeCourier(String id, String name) {
    }
}
