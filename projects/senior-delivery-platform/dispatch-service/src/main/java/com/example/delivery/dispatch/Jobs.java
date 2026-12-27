package com.example.delivery.dispatch;

import com.example.delivery.dispatch.message.DispatchCommand;
import com.example.delivery.dispatch.message.DispatchCommand.CourierHandedOver;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchCancelled;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchRequested;
import com.example.delivery.dispatch.message.DispatchCommand.HandedOverJob;
import com.example.delivery.dispatch.message.DispatchEvent;
import com.example.delivery.dispatch.message.DispatchEvent.CourierAssigned;
import com.example.delivery.dispatch.message.DispatchEvent.DispatchReleased;
import com.example.delivery.dispatch.message.DispatchEvent.ParcelDelivered;
import com.example.delivery.dispatch.message.DispatchEvent.ParcelPickedUp;
import com.example.platform.messaging.Outbox;
import com.example.platform.web.BusinessException;
import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The life of a job. Every step is one conditional update, so two callers can never both succeed. */
@Service
@Transactional
public class Jobs {

    private final JdbcClient jdbc;
    private final Outbox outbox;
    private final Clock clock;

    Jobs(JdbcClient jdbc, Outbox outbox, Clock clock) {
        this.jdbc = jdbc;
        this.outbox = outbox;
        this.clock = clock;
    }

    public void on(DispatchCommand command) {
        switch (command) {
            case DispatchRequested c -> jdbc.sql("""
                    INSERT INTO job (delivery_id, code, zone, pickup_address, dropoff_address, placed_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    ON CONFLICT DO NOTHING
                    """)
                    .params(c.deliveryId(), c.code(), c.zone(), c.pickupAddress(), c.dropoffAddress(),
                            time(c.placedAt()))
                    .update();
            case DispatchCancelled c -> release(c.deliveryId());
            case CourierHandedOver c -> takeOver(c);
        }
    }

    // #region release
    /** Also remembers a delivery we never heard of, so a request that arrives late finds it closed. */
    private void release(long deliveryId) {
        int released = jdbc.sql("""
                INSERT INTO job (delivery_id, status) VALUES (?, 'RELEASED')
                ON CONFLICT (delivery_id) DO UPDATE
                SET status = 'RELEASED', courier_id = NULL, pickup_address = NULL, dropoff_address = NULL
                WHERE job.status IN ('WAITING', 'ASSIGNED', 'RELEASED')
                """).param(deliveryId).update();
        // Zero: the courier has the parcel. ParcelPickedUp is on its way and answers the command.
        if (released == 1) {
            publish(new DispatchReleased(deliveryId, clock.instant()));
        }
    }
    // #endregion release

    private void takeOver(CourierHandedOver courier) {
        jdbc.sql("""
                INSERT INTO courier (id, name, zone, online, latitude, longitude, located_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT DO NOTHING
                """)
                .params(courier.courierId(), courier.name(), courier.zone(), courier.online(), courier.latitude(),
                        courier.longitude(), time(courier.locatedAt()))
                .update();
        HandedOverJob job = courier.job();
        if (job != null) {
            // The courier carries this one already, so a job they got here in the meantime goes to somebody else.
            jdbc.sql("""
                    UPDATE job SET status = 'WAITING', courier_id = NULL
                    WHERE courier_id = ? AND status = 'ASSIGNED'
                      AND NOT EXISTS (SELECT 1 FROM job known WHERE known.delivery_id = ?)
                    """).params(courier.courierId(), job.deliveryId()).update();
            jdbc.sql("""
                    INSERT INTO job (delivery_id, code, zone, pickup_address, dropoff_address, placed_at, status,
                                     courier_id)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT (delivery_id) DO NOTHING
                    """)
                    .params(job.deliveryId(), job.code(), job.zone(), job.pickupAddress(), job.dropoffAddress(),
                            time(job.placedAt()), job.status(), courier.courierId())
                    .update();
        }
    }

    // #region assign
    /**
     * Gives one free courier the oldest waiting job of their zone. SKIP LOCKED lets instances work side by side:
     * each takes the next row nobody else is working on.
     *
     * @return false when there is nothing to do
     */
    public boolean assignNext() {
        Optional<FreeCourier> free = jdbc.sql("""
                SELECT c.id, c.name, c.zone FROM courier c
                WHERE c.online
                  AND EXISTS (SELECT 1 FROM job WHERE job.zone = c.zone AND job.status = 'WAITING')
                  AND NOT EXISTS (
                      SELECT 1 FROM job WHERE job.courier_id = c.id AND job.status IN ('ASSIGNED', 'PICKED_UP'))
                ORDER BY c.id
                LIMIT 1
                FOR UPDATE SKIP LOCKED
                """).query(FreeCourier.class).optional();
        free.ifPresent(courier -> jdbc.sql("""
                UPDATE job SET status = 'ASSIGNED', courier_id = ?
                WHERE delivery_id = (
                    SELECT delivery_id FROM job WHERE zone = ? AND status = 'WAITING'
                    ORDER BY placed_at, delivery_id
                    LIMIT 1
                    FOR UPDATE SKIP LOCKED)
                RETURNING delivery_id
                """)
                .params(courier.id(), courier.zone())
                .query(Long.class)
                .optional()
                .ifPresent(id -> publish(new CourierAssigned(id, courier.id(), courier.name(), clock.instant()))));
        return free.isPresent();
    }
    // #endregion assign

    @Transactional(readOnly = true)
    public Optional<Job> current(String courierId) {
        return jdbc.sql("""
                SELECT delivery_id, code, zone, pickup_address, dropoff_address, status
                FROM job
                WHERE courier_id = ? AND status IN ('ASSIGNED', 'PICKED_UP')
                """).param(courierId).query(Job.class).optional();
    }

    public void pickUp(String courierId, long deliveryId) {
        int changed = jdbc.sql("""
                UPDATE job SET status = 'PICKED_UP' WHERE delivery_id = ? AND courier_id = ? AND status = 'ASSIGNED'
                """).params(deliveryId, courierId).update();
        if (changed == 1) {
            String name = jdbc.sql("SELECT name FROM courier WHERE id = ?")
                    .param(courierId)
                    .query(String.class)
                    .single();
            publish(new ParcelPickedUp(deliveryId, courierId, name, clock.instant()));
        } else {
            requireStatus(courierId, deliveryId, "PICKED_UP");
        }
    }

    public void deliver(String courierId, long deliveryId) {
        int changed = jdbc.sql("""
                UPDATE job SET status = 'DELIVERED', pickup_address = NULL, dropoff_address = NULL
                WHERE delivery_id = ? AND courier_id = ? AND status = 'PICKED_UP'
                """).params(deliveryId, courierId).update();
        if (changed == 1) {
            publish(new ParcelDelivered(deliveryId, courierId, clock.instant()));
        } else {
            requireStatus(courierId, deliveryId, "DELIVERED");
        }
    }

    /** Repeating a step that succeeded is fine: the answer may have been lost on the way. */
    private void requireStatus(String courierId, long deliveryId, String status) {
        long found = jdbc.sql("SELECT count(*) FROM job WHERE delivery_id = ? AND courier_id = ? AND status = ?")
                .params(deliveryId, courierId, status)
                .query(Long.class)
                .single();
        if (found == 0) {
            throw new BusinessException(DispatchError.NO_SUCH_JOB);
        }
    }

    private void publish(DispatchEvent event) {
        outbox.add(DispatchEvent.TOPIC, event.deliveryId(), event);
    }

    private static OffsetDateTime time(Instant instant) {
        return instant == null ? null : instant.atOffset(ZoneOffset.UTC);
    }

    record FreeCourier(String id, String name, String zone) {
    }

    public record Job(
            Long deliveryId, String code, String zone, String pickupAddress, String dropoffAddress, String status) {
    }
}
