package com.example.delivery.tracking;

import com.example.delivery.tracking.Trackings.Tracking;
import com.example.delivery.tracking.location.CourierLocation;
import com.example.delivery.tracking.location.LocationClient;
import com.example.platform.web.BusinessException;
import java.time.Instant;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
class TrackingController {

    private final Trackings trackings;
    private final LocationClient locations;

    TrackingController(Trackings trackings, LocationClient locations) {
        this.trackings = trackings;
        this.locations = locations;
    }

    @GetMapping("/api/v1/tracking/{code}")
    TrackingResponse track(@PathVariable String code) {
        Tracking tracking = trackings.find(code)
                .orElseThrow(() -> new BusinessException(TrackingError.TRACKING_NOT_FOUND));
        CourierLocation location = tracking.onTheWay()
                ? locations.find(tracking.deliveryId())
                : CourierLocation.notApplicable();
        return new TrackingResponse(
                tracking.status(),
                tracking.courierName(),
                tracking.placedAt(),
                tracking.assignedAt(),
                tracking.pickedUpAt(),
                tracking.closedAt(),
                location.position(),
                location.status());
    }

    record TrackingResponse(
            String status,
            String courierName,
            Instant placedAt,
            Instant assignedAt,
            Instant pickedUpAt,
            Instant closedAt,
            CourierLocation.Position location,
            CourierLocation.Status locationStatus) {
    }
}
