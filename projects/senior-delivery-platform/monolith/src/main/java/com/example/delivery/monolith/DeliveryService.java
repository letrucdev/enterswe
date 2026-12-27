package com.example.delivery.monolith;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Places, cancels, assigns and expires deliveries. Every feature of the company passes through this class. */
@Service
class DeliveryService {

    private static final String SELECT = """
            SELECT d.id, d.code, d.customer_id, d.zone, d.pickup_address, d.dropoff_address, d.fee, d.status,
                   d.close_reason, c.name AS courier_name, d.created_at
            FROM delivery d LEFT JOIN courier c ON c.id = d.courier_id
            """;
    private static final int LIST_SIZE = 50;
    private static final long ASSIGNER_LOCK = 4_201;

    private final SecureRandom random = new SecureRandom();
    private final JdbcClient jdbc;
    private final Wallets wallets;
    private final Clock clock;
    private final Duration searchLimit;

    DeliveryService(
            JdbcClient jdbc, Wallets wallets, Clock clock, @Value("${delivery.search-limit}") Duration searchLimit) {
        this.jdbc = jdbc;
        this.wallets = wallets;
        this.clock = clock;
        this.searchLimit = searchLimit;
    }

    @Transactional
    public Delivery place(String customerId, UUID key, DeliveryRequest request) {
        long fee = jdbc.sql("SELECT fee FROM zone_fee WHERE zone = ?")
                .param(request.zone())
                .query(Long.class)
                .optional()
                .orElseThrow(() -> new BusinessException(ErrorCode.ZONE_NOT_SERVED));
        Optional<Long> added = jdbc.sql("""
                INSERT INTO delivery (code, customer_id, idempotency_key, zone, pickup_address, dropoff_address, fee,
                                      created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (customer_id, idempotency_key) DO NOTHING
                RETURNING id
                """)
                .params(newCode(), customerId, key, request.zone(), request.pickupAddress(),
                        request.dropoffAddress(), fee, now())
                .query(Long.class)
                .optional();
        added.ifPresent(id -> wallets.charge(customerId, id, fee));
        return jdbc.sql(SELECT + "WHERE d.customer_id = ? AND d.idempotency_key = ?")
                .params(customerId, key)
                .query(Delivery.class)
                .single();
    }

    @Transactional(readOnly = true)
    public Delivery get(String customerId, Long id) {
        return jdbc.sql(SELECT + "WHERE d.id = ? AND d.customer_id = ?")
                .params(id, customerId)
                .query(Delivery.class)
                .optional()
                .orElseThrow(() -> new BusinessException(ErrorCode.DELIVERY_NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public List<Delivery> list(String customerId, long before) {
        return jdbc.sql(SELECT + "WHERE d.customer_id = ? AND d.id < ? ORDER BY d.id DESC LIMIT ?")
                .params(customerId, before, LIST_SIZE)
                .query(Delivery.class)
                .list();
    }

    @Transactional
    public Delivery cancel(String customerId, Long id) {
        get(customerId, id);
        if (!close(id, "CUSTOMER", "status IN ('PLACED', 'ASSIGNED')")) {
            throw new BusinessException(ErrorCode.DELIVERY_CLOSED);
        }
        return get(customerId, id);
    }

    @Scheduled(fixedDelayString = "1s")
    @Transactional
    public void assignAndExpire() {
        if (!jdbc.sql("SELECT pg_try_advisory_xact_lock(?)").param(ASSIGNER_LOCK).query(Boolean.class).single()) {
            return;
        }
        for (Long id : jdbc.sql("SELECT id FROM delivery WHERE status = 'PLACED' AND created_at <= ? ORDER BY id")
                .param(now().minus(searchLimit))
                .query(Long.class)
                .list()) {
            close(id, "NO_COURIER", "status = 'PLACED'");
        }
        for (Waiting waiting : jdbc.sql("""
                SELECT id, zone FROM delivery WHERE status = 'PLACED' ORDER BY created_at, id LIMIT 200
                """).query(Waiting.class).list()) {
            assign(waiting);
        }
    }

    private void assign(Waiting waiting) {
        jdbc.sql("""
                SELECT c.id FROM courier c
                WHERE c.zone = ? AND c.online
                  AND NOT EXISTS (
                      SELECT 1 FROM delivery d WHERE d.courier_id = c.id AND d.status IN ('ASSIGNED', 'PICKED_UP'))
                ORDER BY c.id
                LIMIT 1
                FOR UPDATE SKIP LOCKED
                """).param(waiting.zone()).query(String.class).optional().ifPresent(courierId -> jdbc.sql("""
                        UPDATE delivery SET status = 'ASSIGNED', courier_id = ?, assigned_at = ?
                        WHERE id = ? AND status = 'PLACED'
                        """).params(courierId, now(), waiting.id()).update());
    }

    private boolean close(Long id, String reason, String condition) {
        Optional<Closed> closed = jdbc.sql("""
                UPDATE delivery SET status = 'CANCELLED', close_reason = ?, closed_at = ?
                WHERE id = ? AND %s
                RETURNING customer_id, fee
                """.formatted(condition)).params(reason, now(), id).query(Closed.class).optional();
        closed.ifPresent(row -> wallets.refund(row.customerId(), id, row.fee()));
        return closed.isPresent();
    }

    private OffsetDateTime now() {
        return clock.instant().atOffset(ZoneOffset.UTC);
    }

    private String newCode() {
        byte[] bytes = new byte[16];
        random.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }

    record Waiting(Long id, String zone) {
    }

    record Closed(String customerId, long fee) {
    }
}
