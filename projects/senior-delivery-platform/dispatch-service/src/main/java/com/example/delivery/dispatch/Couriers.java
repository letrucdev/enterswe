package com.example.delivery.dispatch;

import com.example.platform.web.BusinessException;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class Couriers {

    private final JdbcClient jdbc;
    private final Jobs jobs;
    private final DispatchProperties properties;
    private final Clock clock;

    Couriers(JdbcClient jdbc, Jobs jobs, DispatchProperties properties, Clock clock) {
        this.jdbc = jdbc;
        this.jobs = jobs;
        this.properties = properties;
        this.clock = clock;
    }

    public void start(String courierId, String name, String zone) {
        if (!properties.zones().contains(zone)) {
            throw new BusinessException(DispatchError.ZONE_NOT_SERVED);
        }
        jdbc.sql("""
                INSERT INTO courier (id, name, zone, online) VALUES (?, ?, ?, true)
                ON CONFLICT (id) DO UPDATE SET name = excluded.name, zone = excluded.zone, online = true
                """).params(courierId, name, zone).update();
    }

    /** Locks the courier before looking, so {@link Jobs#assignNext} cannot give them a job in between (BR-10). */
    public void end(String courierId) {
        jdbc.sql("SELECT id FROM courier WHERE id = ? FOR UPDATE").param(courierId).query(String.class).optional();
        if (jobs.current(courierId).isPresent()) {
            throw new BusinessException(DispatchError.JOB_IN_PROGRESS);
        }
        jdbc.sql("UPDATE courier SET online = false WHERE id = ?").param(courierId).update();
    }

    public void locate(String courierId, double latitude, double longitude) {
        jdbc.sql("UPDATE courier SET latitude = ?, longitude = ?, located_at = ? WHERE id = ?")
                .params(latitude, longitude, clock.instant().atOffset(ZoneOffset.UTC), courierId)
                .update();
    }

    /** BR-13: only while the courier carries this delivery. */
    @Transactional(readOnly = true)
    public Optional<Location> locationFor(long deliveryId) {
        return jdbc.sql("""
                SELECT c.latitude, c.longitude, c.located_at
                FROM job j JOIN courier c ON c.id = j.courier_id
                WHERE j.delivery_id = ? AND j.status IN ('ASSIGNED', 'PICKED_UP') AND c.located_at IS NOT NULL
                """).param(deliveryId).query(Location.class).optional();
    }

    public record Location(double latitude, double longitude, Instant locatedAt) {
    }
}
