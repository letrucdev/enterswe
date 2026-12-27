package com.example.delivery.order.legacy;

import com.example.delivery.order.OrderError;
import com.example.platform.web.BusinessException;
import java.time.Instant;
import java.util.Set;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
@ConditionalOnLegacyDispatch
class LegacyTrackingController {

    private static final Set<String> ON_THE_WAY = Set.of("ASSIGNED", "PICKED_UP");

    private final JdbcClient jdbc;

    LegacyTrackingController(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/api/v1/tracking/{code}")
    Tracking track(@PathVariable String code) {
        return jdbc.sql("""
                SELECT d.status, d.courier_name, d.created_at, d.assigned_at, d.picked_up_at, d.closed_at,
                       c.latitude, c.longitude, c.located_at
                FROM delivery d LEFT JOIN courier c ON c.id = d.courier_id
                WHERE d.code = ?
                """).param(code).query(Row.class).optional().map(LegacyTrackingController::toResponse)
                .orElseThrow(() -> new BusinessException(OrderError.TRACKING_NOT_FOUND));
    }

    private static Tracking toResponse(Row row) {
        boolean onTheWay = ON_THE_WAY.contains(row.status());
        Location location = onTheWay && row.locatedAt() != null
                ? new Location(row.latitude(), row.longitude(), row.locatedAt())
                : null;
        return new Tracking(
                row.status(),
                row.courierName(),
                row.createdAt(),
                row.assignedAt(),
                row.pickedUpAt(),
                row.closedAt(),
                location,
                onTheWay ? "AVAILABLE" : "NOT_APPLICABLE");
    }

    record Row(
            String status,
            String courierName,
            Instant createdAt,
            Instant assignedAt,
            Instant pickedUpAt,
            Instant closedAt,
            Double latitude,
            Double longitude,
            Instant locatedAt) {
    }

    record Location(double latitude, double longitude, Instant at) {
    }

    record Tracking(
            String status,
            String courierName,
            Instant placedAt,
            Instant assignedAt,
            Instant pickedUpAt,
            Instant closedAt,
            Location location,
            String locationStatus) {
    }
}
