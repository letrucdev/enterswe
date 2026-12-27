package com.example.delivery.order;

import com.example.delivery.order.message.DeliveryChanged;
import com.example.delivery.order.message.Topics;
import com.example.platform.messaging.Outbox;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Every change goes through {@link #change}, so none can forget the version or the message. */
@Repository
public class Deliveries {

    private static final String COLUMNS = """
            id, version, code, customer_id, zone, pickup_address, dropoff_address, fee, status, close_reason,
            courier_id, courier_name, created_at, assigned_at, picked_up_at, closed_at
            """;

    private final SecureRandom random = new SecureRandom();
    private final JdbcClient jdbc;
    private final Outbox outbox;
    private final Clock clock;

    Deliveries(JdbcClient jdbc, Outbox outbox, Clock clock) {
        this.jdbc = jdbc;
        this.outbox = outbox;
        this.clock = clock;
    }

    /** @return empty when this customer used the key before (BR-02) */
    Optional<Delivery> add(String customerId, UUID key, DeliveryRequest request, long fee, Instant now) {
        Optional<Delivery> added = jdbc.sql("""
                INSERT INTO delivery (code, customer_id, idempotency_key, zone, pickup_address, dropoff_address, fee,
                                      created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (customer_id, idempotency_key) DO NOTHING
                RETURNING
                """ + COLUMNS)
                .params(newCode(), customerId, key, request.zone(), request.pickupAddress(),
                        request.dropoffAddress(), fee, now.atOffset(ZoneOffset.UTC))
                .query(Delivery.class)
                .optional();
        added.ifPresent(this::publish);
        return added;
    }

    Optional<Delivery> find(String customerId, long id) {
        return select("id = ? AND customer_id = ?", id, customerId).stream().findFirst();
    }

    Optional<Delivery> findByKey(String customerId, UUID key) {
        return select("customer_id = ? AND idempotency_key = ?", customerId, key).stream().findFirst();
    }

    List<Delivery> page(String customerId, long before, int size) {
        return select("customer_id = ? AND id < ? ORDER BY id DESC LIMIT ?", customerId, before, size);
    }

    public List<Delivery> placed() {
        return select("status = 'PLACED' ORDER BY id");
    }

    List<Long> placedBefore(Instant limit, int size) {
        return jdbc.sql("SELECT id FROM delivery WHERE status = 'PLACED' AND created_at <= ? ORDER BY id LIMIT ?")
                .params(limit.atOffset(ZoneOffset.UTC), size)
                .query(Long.class)
                .list();
    }

    // #region changes
    /** Only once: two instances may look for a courier at the same time. */
    public Optional<Delivery> assign(long id, String courierId, String courierName, Instant at) {
        return assignFrom("status = 'PLACED'", id, courierId, courierName, at);
    }

    /** What dispatch-service decided. It may take a delivery from one courier and give it to another. */
    Optional<Delivery> assignedByDispatch(long id, String courierId, String courierName, Instant at) {
        return assignFrom("status IN ('PLACED', 'ASSIGNED')", id, courierId, courierName, at);
    }

    private Optional<Delivery> assignFrom(
            String from, long id, String courierId, String courierName, Instant at) {
        return change("status = 'ASSIGNED', courier_id = ?, courier_name = ?, assigned_at = ?",
                "id = ? AND " + from, courierId, courierName, time(at), id);
    }

    /** Also from CANCELLING: the courier was faster, so the delivery goes on and is not refunded. */
    public Optional<Delivery> pickUp(long id, String courierId, String courierName, Instant at) {
        return change("""
                        status = 'PICKED_UP', close_reason = NULL, cancelling_at = NULL, courier_id = ?,
                        courier_name = ?, picked_up_at = ?
                        """,
                "id = ? AND status IN ('PLACED', 'ASSIGNED', 'CANCELLING')", courierId, courierName, time(at), id);
    }

    public Optional<Delivery> deliver(long id, Instant at) {
        return change("status = 'DELIVERED', closed_at = ?", "id = ? AND status = 'PICKED_UP'", time(at), id);
    }

    Optional<Delivery> startCancelling(long id, CloseReason reason) {
        String from = reason == CloseReason.CUSTOMER ? "status IN ('PLACED', 'ASSIGNED')" : "status = 'PLACED'";
        return change("status = 'CANCELLING', close_reason = ?, cancelling_at = ?", "id = ? AND " + from,
                reason.name(), time(clock.instant()), id);
    }

    Optional<Delivery> finishCancelling(long id, Instant at) {
        return change("status = 'CANCELLED', closed_at = ?", "id = ? AND status = 'CANCELLING'", time(at), id);
    }

    private Optional<Delivery> change(String assignments, String condition, Object... params) {
        Optional<Delivery> changed = jdbc.sql(
                        "UPDATE delivery SET version = version + 1, " + assignments + " WHERE " + condition
                                + " RETURNING " + COLUMNS)
                .params(params)
                .query(Delivery.class)
                .optional();
        changed.ifPresent(this::publish);
        return changed;
    }
    // #endregion changes

    // #region replay
    /** Sends the state of the next deliveries again. A new version, because the old application did not count them. */
    List<Long> replay(long after, int size) {
        List<Delivery> batch = new ArrayList<>(jdbc.sql("""
                UPDATE delivery SET version = version + 1
                WHERE id IN (SELECT id FROM delivery WHERE id > ? ORDER BY id LIMIT ? FOR UPDATE)
                RETURNING
                """ + COLUMNS).params(after, size).query(Delivery.class).list());
        batch.forEach(this::publish);
        return batch.stream().map(Delivery::id).sorted().toList();
    }
    // #endregion replay

    private List<Delivery> select(String condition, Object... params) {
        return jdbc.sql("SELECT " + COLUMNS + " FROM delivery WHERE " + condition)
                .params(params)
                .query(Delivery.class)
                .list();
    }

    private void publish(Delivery delivery) {
        outbox.add(Topics.DELIVERY_EVENTS, delivery.id(), new DeliveryChanged(
                delivery.id(),
                delivery.version(),
                delivery.code(),
                delivery.status().name(),
                delivery.closeReason() == null ? null : delivery.closeReason().name(),
                delivery.courierId(),
                delivery.courierName(),
                delivery.createdAt(),
                delivery.assignedAt(),
                delivery.pickedUpAt(),
                delivery.closedAt(),
                clock.instant()));
    }

    private static Object time(Instant at) {
        return at.atOffset(ZoneOffset.UTC);
    }

    /** 128 random bits: the code is all a visitor needs to see the tracking page. */
    private String newCode() {
        byte[] bytes = new byte[16];
        random.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }
}
