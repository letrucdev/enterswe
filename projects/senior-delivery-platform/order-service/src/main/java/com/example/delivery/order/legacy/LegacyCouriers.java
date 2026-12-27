package com.example.delivery.order.legacy;

import com.example.delivery.order.Deliveries;
import com.example.delivery.order.OrderError;
import com.example.platform.web.BusinessException;
import java.time.Clock;
import java.time.ZoneOffset;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@ConditionalOnLegacyDispatch
public class LegacyCouriers {

    private final JdbcClient jdbc;
    private final DispatchOwner owner;
    private final Deliveries deliveries;
    private final Clock clock;

    LegacyCouriers(JdbcClient jdbc, DispatchOwner owner, Deliveries deliveries, Clock clock) {
        this.jdbc = jdbc;
        this.owner = owner;
        this.deliveries = deliveries;
        this.clock = clock;
    }

    public void start(String courierId, String name, String zone) {
        requireLocal();
        if (jdbc.sql("SELECT count(*) FROM zone_fee WHERE zone = ?").param(zone).query(Long.class).single() == 0) {
            throw new BusinessException(OrderError.ZONE_NOT_SERVED);
        }
        jdbc.sql("""
                INSERT INTO courier (id, name, zone, online) VALUES (?, ?, ?, true)
                ON CONFLICT (id) DO UPDATE SET name = excluded.name, zone = excluded.zone, online = true
                """).params(courierId, name, zone).update();
    }

    public void end(String courierId) {
        requireLocal();
        // Locks the courier first, so the assigner cannot give them a delivery in between.
        jdbc.sql("SELECT id FROM courier WHERE id = ? FOR UPDATE").param(courierId).query(String.class).optional();
        if (job(courierId).isPresent()) {
            throw new BusinessException(OrderError.JOB_IN_PROGRESS);
        }
        jdbc.sql("UPDATE courier SET online = false WHERE id = ?").param(courierId).update();
    }

    public void locate(String courierId, double latitude, double longitude) {
        requireLocal();
        jdbc.sql("UPDATE courier SET latitude = ?, longitude = ?, located_at = ? WHERE id = ?")
                .params(latitude, longitude, clock.instant().atOffset(ZoneOffset.UTC), courierId)
                .update();
    }

    public Optional<Job> job(String courierId) {
        requireLocal();
        return jdbc.sql("""
                SELECT id AS delivery_id, code, zone, pickup_address, dropoff_address, status
                FROM delivery
                WHERE courier_id = ? AND status IN ('ASSIGNED', 'PICKED_UP')
                """).param(courierId).query(Job.class).optional();
    }

    public void pickUp(String courierId, long deliveryId) {
        requireLocal();
        Holding holding = holding(courierId, deliveryId);
        if (holding.status().equals("ASSIGNED")) {
            deliveries.pickUp(deliveryId, courierId, holding.courierName(), clock.instant());
        } else if (!holding.status().equals("PICKED_UP")) {
            throw new BusinessException(OrderError.NO_SUCH_JOB);
        }
    }

    public void deliver(String courierId, long deliveryId) {
        requireLocal();
        Holding holding = holding(courierId, deliveryId);
        if (holding.status().equals("PICKED_UP")) {
            deliveries.deliver(deliveryId, clock.instant());
        } else if (!holding.status().equals("DELIVERED")) {
            throw new BusinessException(OrderError.NO_SUCH_JOB);
        }
    }

    private Holding holding(String courierId, long deliveryId) {
        return jdbc.sql("SELECT status, courier_name FROM delivery WHERE id = ? AND courier_id = ? FOR UPDATE")
                .params(deliveryId, courierId)
                .query(Holding.class)
                .optional()
                .orElseThrow(() -> new BusinessException(OrderError.NO_SUCH_JOB));
    }

    private void requireLocal() {
        if (!owner.isLocal()) {
            throw new DispatchMovedException();
        }
    }

    record Holding(String status, String courierName) {
    }

    public record Job(
            Long deliveryId, String code, String zone, String pickupAddress, String dropoffAddress, String status) {
    }

    static class DispatchMovedException extends RuntimeException {
    }
}
