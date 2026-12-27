package com.example.delivery.dispatch;

import com.example.delivery.dispatch.message.DispatchCommand.DispatchRequested;
import com.example.delivery.dispatch.message.DispatchCommand.HandedOverJob;
import java.time.ZoneOffset;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/**
 * Every step of a job is one conditional update, so two callers can never both succeed. The methods tell whether the row
 * was changed. What that means is decided by {@link JobService}.
 */
@Repository
class JobRepository {

    private final JdbcClient jdbc;

    JobRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    void addWaiting(DispatchRequested request) {
        jdbc.sql("""
                INSERT INTO job (delivery_id, code, zone, pickup_address, dropoff_address, placed_at)
                VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT DO NOTHING
                """)
                .params(request.deliveryId(), request.code(), request.zone(), request.pickupAddress(),
                        request.dropoffAddress(), request.placedAt().atOffset(ZoneOffset.UTC))
                .update();
    }

    void addHandedOver(String courierId, HandedOverJob job) {
        jdbc.sql("""
                INSERT INTO job (delivery_id, code, zone, pickup_address, dropoff_address, placed_at, status, courier_id)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (delivery_id) DO NOTHING
                """)
                .params(job.deliveryId(), job.code(), job.zone(), job.pickupAddress(), job.dropoffAddress(),
                        job.placedAt().atOffset(ZoneOffset.UTC), job.status(), courierId)
                .update();
    }

    /** Puts back what the courier has not picked up yet, unless the handed over delivery is known already. */
    void putBackFor(String courierId, long handedOverDeliveryId) {
        jdbc.sql("""
                UPDATE job SET status = 'WAITING', courier_id = NULL
                WHERE courier_id = ? AND status = 'ASSIGNED'
                  AND NOT EXISTS (SELECT 1 FROM job known WHERE known.delivery_id = ?)
                """).params(courierId, handedOverDeliveryId).update();
    }

    // #region release
    /** Also remembers a delivery we never heard of, so a request that arrives late finds it closed. */
    boolean release(long deliveryId) {
        return jdbc.sql("""
                INSERT INTO job (delivery_id, status) VALUES (?, 'RELEASED')
                ON CONFLICT (delivery_id) DO UPDATE
                SET status = 'RELEASED', courier_id = NULL, pickup_address = NULL, dropoff_address = NULL
                WHERE job.status IN ('WAITING', 'ASSIGNED', 'RELEASED')
                """).param(deliveryId).update() == 1;
    }
    // #endregion release

    // #region assign
    /** SKIP LOCKED takes the next row nobody else is working on. */
    Optional<Long> assignOldest(String zone, String courierId) {
        return jdbc.sql("""
                UPDATE job SET status = 'ASSIGNED', courier_id = ?
                WHERE delivery_id = (
                    SELECT delivery_id FROM job WHERE zone = ? AND status = 'WAITING'
                    ORDER BY placed_at, delivery_id
                    LIMIT 1
                    FOR UPDATE SKIP LOCKED)
                RETURNING delivery_id
                """).params(courierId, zone).query(Long.class).optional();
    }
    // #endregion assign

    boolean pickUp(String courierId, long deliveryId) {
        return jdbc.sql("""
                UPDATE job SET status = 'PICKED_UP' WHERE delivery_id = ? AND courier_id = ? AND status = 'ASSIGNED'
                """).params(deliveryId, courierId).update() == 1;
    }

    boolean deliver(String courierId, long deliveryId) {
        return jdbc.sql("""
                UPDATE job SET status = 'DELIVERED', pickup_address = NULL, dropoff_address = NULL
                WHERE delivery_id = ? AND courier_id = ? AND status = 'PICKED_UP'
                """).params(deliveryId, courierId).update() == 1;
    }

    boolean hasStatus(String courierId, long deliveryId, String status) {
        return jdbc.sql("SELECT count(*) FROM job WHERE delivery_id = ? AND courier_id = ? AND status = ?")
                .params(deliveryId, courierId, status)
                .query(Long.class)
                .single() > 0;
    }

    Optional<Job> findActive(String courierId) {
        return jdbc.sql("""
                SELECT delivery_id, code, zone, pickup_address, dropoff_address, status
                FROM job
                WHERE courier_id = ? AND status IN ('ASSIGNED', 'PICKED_UP')
                """).param(courierId).query(Job.class).optional();
    }
}
