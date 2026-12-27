package com.example.delivery.monolith;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
class CourierService {

    private final JdbcClient jdbc;
    private final Clock clock;

    CourierService(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    public void start(String courierId, String name, String zone) {
        if (jdbc.sql("SELECT count(*) FROM zone_fee WHERE zone = ?").param(zone).query(Long.class).single() == 0) {
            throw new BusinessException(ErrorCode.ZONE_NOT_SERVED);
        }
        jdbc.sql("""
                INSERT INTO courier (id, name, zone, online) VALUES (?, ?, ?, true)
                ON CONFLICT (id) DO UPDATE SET name = excluded.name, zone = excluded.zone, online = true
                """).params(courierId, name, zone).update();
    }

    public void end(String courierId) {
        // Locks the courier first, so the assigner cannot give them a delivery in between.
        jdbc.sql("SELECT id FROM courier WHERE id = ? FOR UPDATE").param(courierId).query(String.class).optional();
        if (job(courierId).isPresent()) {
            throw new BusinessException(ErrorCode.JOB_IN_PROGRESS);
        }
        jdbc.sql("UPDATE courier SET online = false WHERE id = ?").param(courierId).update();
    }

    public void locate(String courierId, double latitude, double longitude) {
        jdbc.sql("UPDATE courier SET latitude = ?, longitude = ?, located_at = ? WHERE id = ?")
                .params(latitude, longitude, now(), courierId)
                .update();
    }

    public Optional<Job> job(String courierId) {
        return jdbc.sql("""
                SELECT id AS delivery_id, code, zone, pickup_address, dropoff_address, status
                FROM delivery
                WHERE courier_id = ? AND status IN ('ASSIGNED', 'PICKED_UP')
                """).param(courierId).query(Job.class).optional();
    }

    public void pickUp(String courierId, Long deliveryId) {
        move(courierId, deliveryId, "ASSIGNED", "PICKED_UP", "picked_up_at");
    }

    public void deliver(String courierId, Long deliveryId) {
        move(courierId, deliveryId, "PICKED_UP", "DELIVERED", "closed_at");
    }

    private void move(String courierId, Long deliveryId, String from, String to, String timeColumn) {
        int changed = jdbc.sql("""
                UPDATE delivery SET status = ?, %s = ? WHERE id = ? AND courier_id = ? AND status = ?
                """.formatted(timeColumn)).params(to, now(), deliveryId, courierId, from).update();
        // Repeating a step that succeeded is fine: the answer may have been lost on the way.
        if (changed == 0 && !hasStatus(courierId, deliveryId, to)) {
            throw new BusinessException(ErrorCode.NO_SUCH_JOB);
        }
    }

    private boolean hasStatus(String courierId, Long deliveryId, String status) {
        return jdbc.sql("SELECT count(*) FROM delivery WHERE id = ? AND courier_id = ? AND status = ?")
                .params(deliveryId, courierId, status)
                .query(Long.class)
                .single() == 1;
    }

    private OffsetDateTime now() {
        return clock.instant().atOffset(ZoneOffset.UTC);
    }

    record Job(Long deliveryId, String code, String zone, String pickupAddress, String dropoffAddress, String status) {
    }
}
