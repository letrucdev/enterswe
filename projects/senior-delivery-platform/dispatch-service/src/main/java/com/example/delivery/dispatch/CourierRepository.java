package com.example.delivery.dispatch;

import com.example.delivery.dispatch.message.DispatchCommand.CourierHandedOver;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class CourierRepository {

    private final JdbcClient jdbc;

    CourierRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    void saveOnline(String courierId, String name, String zone) {
        jdbc.sql("""
                INSERT INTO courier (id, name, zone, online) VALUES (?, ?, ?, true)
                ON CONFLICT (id) DO UPDATE SET name = excluded.name, zone = excluded.zone, online = true
                """).params(courierId, name, zone).update();
    }

    void addHandedOver(CourierHandedOver courier) {
        jdbc.sql("""
                INSERT INTO courier (id, name, zone, online, latitude, longitude, located_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT DO NOTHING
                """)
                .params(courier.courierId(), courier.name(), courier.zone(), courier.online(), courier.latitude(),
                        courier.longitude(), time(courier.locatedAt()))
                .update();
    }

    // #region free
    /** The lock keeps other instances away from this courier. SKIP LOCKED sends them to the next one. */
    Optional<FreeCourier> lockNextFree() {
        return jdbc.sql("""
                SELECT c.id, c.name, c.zone FROM courier c
                WHERE c.online
                  AND EXISTS (SELECT 1 FROM job WHERE job.zone = c.zone AND job.status = 'WAITING')
                  AND NOT EXISTS (
                      SELECT 1 FROM job WHERE job.courier_id = c.id AND job.status IN ('ASSIGNED', 'PICKED_UP'))
                ORDER BY c.id
                LIMIT 1
                FOR UPDATE SKIP LOCKED
                """).query(FreeCourier.class).optional();
    }
    // #endregion free

    void lock(String courierId) {
        jdbc.sql("SELECT id FROM courier WHERE id = ? FOR UPDATE").param(courierId).query(String.class).optional();
    }

    void setOffline(String courierId) {
        jdbc.sql("UPDATE courier SET online = false WHERE id = ?").param(courierId).update();
    }

    void saveLocation(String courierId, Location location) {
        jdbc.sql("UPDATE courier SET latitude = ?, longitude = ?, located_at = ? WHERE id = ?")
                .params(location.latitude(), location.longitude(), time(location.locatedAt()), courierId)
                .update();
    }

    String name(String courierId) {
        return jdbc.sql("SELECT name FROM courier WHERE id = ?").param(courierId).query(String.class).single();
    }

    /** BR-13: only while the courier carries this delivery. */
    Optional<Location> findLocation(long deliveryId) {
        return jdbc.sql("""
                SELECT c.latitude, c.longitude, c.located_at
                FROM job j JOIN courier c ON c.id = j.courier_id
                WHERE j.delivery_id = ? AND j.status IN ('ASSIGNED', 'PICKED_UP') AND c.located_at IS NOT NULL
                """).param(deliveryId).query(Location.class).optional();
    }

    private static OffsetDateTime time(Instant instant) {
        return instant == null ? null : instant.atOffset(ZoneOffset.UTC);
    }

    record FreeCourier(String id, String name, String zone) {
    }
}
