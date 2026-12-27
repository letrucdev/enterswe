package com.example.delivery.order.legacy;

import com.example.delivery.order.Deliveries;
import com.example.delivery.order.Delivery;
import com.example.delivery.order.RemoteDispatch;
import com.example.delivery.order.legacy.CourierHandedOver.HandedOverJob;
import com.example.delivery.order.message.Topics;
import com.example.platform.messaging.Outbox;
import java.time.Instant;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Gives couriers, their jobs and all waiting deliveries to dispatch-service (UC-06, ADR 0003). */
@Service
@ConditionalOnLegacyDispatch
public class Handover {

    private final JdbcClient jdbc;
    private final DispatchOwner owner;
    private final Deliveries deliveries;
    private final RemoteDispatch remote;
    private final Outbox outbox;

    Handover(JdbcClient jdbc, DispatchOwner owner, Deliveries deliveries, RemoteDispatch remote, Outbox outbox) {
        this.jdbc = jdbc;
        this.owner = owner;
        this.deliveries = deliveries;
        this.remote = remote;
        this.outbox = outbox;
    }

    // #region handover
    @Transactional
    public Result run() {
        if (!owner.handOver()) {
            return new Result(0, 0);
        }
        // Nobody else can change a courier or place a delivery until this commits.
        List<Row> couriers = jdbc.sql("""
                SELECT c.id AS courier_id, c.name, c.zone, c.online, c.latitude, c.longitude, c.located_at,
                       d.id AS delivery_id, d.code, d.zone AS delivery_zone, d.pickup_address, d.dropoff_address,
                       d.created_at, d.status
                FROM courier c
                LEFT JOIN delivery d ON d.courier_id = c.id AND d.status IN ('ASSIGNED', 'PICKED_UP')
                ORDER BY c.id
                """).query(Row.class).list();
        couriers.forEach(row -> outbox.add(Topics.COMMANDS, row.courierId(), row.toMessage()));
        List<Delivery> waiting = deliveries.placed();
        waiting.forEach(remote::request);
        return new Result(couriers.size(), waiting.size());
    }
    // #endregion handover

    public record Result(int couriers, int waitingDeliveries) {
    }

    record Row(
            String courierId,
            String name,
            String zone,
            boolean online,
            Double latitude,
            Double longitude,
            Instant locatedAt,
            Long deliveryId,
            String code,
            String deliveryZone,
            String pickupAddress,
            String dropoffAddress,
            Instant createdAt,
            String status) {

        CourierHandedOver toMessage() {
            HandedOverJob job = deliveryId == null
                    ? null
                    : new HandedOverJob(
                            deliveryId, code, deliveryZone, pickupAddress, dropoffAddress, createdAt, status);
            return new CourierHandedOver(courierId, name, zone, online, latitude, longitude, locatedAt, job);
        }
    }
}
