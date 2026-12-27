package com.example.delivery.dispatch;

import com.example.platform.web.BusinessException;
import java.time.Clock;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CourierService {

    private final CourierRepository couriers;
    private final JobRepository jobs;
    private final DispatchProperties properties;
    private final Clock clock;

    CourierService(CourierRepository couriers, JobRepository jobs, DispatchProperties properties, Clock clock) {
        this.couriers = couriers;
        this.jobs = jobs;
        this.properties = properties;
        this.clock = clock;
    }

    public void start(String courierId, String name, String zone) {
        if (!properties.zones().contains(zone)) {
            throw new BusinessException(DispatchError.ZONE_NOT_SERVED);
        }
        couriers.saveOnline(courierId, name, zone);
    }

    /** Locks the courier before looking, so {@link JobService#assignNext} cannot give them a job in between (BR-10). */
    public void end(String courierId) {
        couriers.lock(courierId);
        if (jobs.findActive(courierId).isPresent()) {
            throw new BusinessException(DispatchError.JOB_IN_PROGRESS);
        }
        couriers.setOffline(courierId);
    }

    public void locate(String courierId, double latitude, double longitude) {
        couriers.saveLocation(courierId, new Location(latitude, longitude, clock.instant()));
    }

    @Transactional(readOnly = true)
    public Optional<Location> locationFor(long deliveryId) {
        return couriers.findLocation(deliveryId);
    }
}
