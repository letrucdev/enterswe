package com.example.delivery.tracking;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class Trackings {

    private final JdbcClient jdbc;

    Trackings(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region save
    /** Repeated and late messages have a version that is not higher, so no inbox is needed. */
    void save(DeliveryChanged event) {
        jdbc.sql("""
                INSERT INTO tracking (delivery_id, version, code, status, courier_name, placed_at, assigned_at,
                                      picked_up_at, closed_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (delivery_id) DO UPDATE
                SET version = excluded.version, status = excluded.status, courier_name = excluded.courier_name,
                    assigned_at = excluded.assigned_at, picked_up_at = excluded.picked_up_at,
                    closed_at = excluded.closed_at
                WHERE excluded.version > tracking.version
                """)
                .params(event.deliveryId(), event.version(), event.code(), event.status(), event.courierName(),
                        time(event.placedAt()), time(event.assignedAt()), time(event.pickedUpAt()),
                        time(event.closedAt()))
                .update();
    }
    // #endregion save

    Optional<Tracking> find(String code) {
        return jdbc.sql("""
                SELECT delivery_id, status, courier_name, placed_at, assigned_at, picked_up_at, closed_at
                FROM tracking
                WHERE code = ?
                """).param(code).query(Tracking.class).optional();
    }

    private static OffsetDateTime time(Instant instant) {
        return instant == null ? null : instant.atOffset(ZoneOffset.UTC);
    }

    record Tracking(
            long deliveryId,
            String status,
            String courierName,
            Instant placedAt,
            Instant assignedAt,
            Instant pickedUpAt,
            Instant closedAt) {

        boolean onTheWay() {
            return status.equals("ASSIGNED") || status.equals("PICKED_UP");
        }
    }
}
