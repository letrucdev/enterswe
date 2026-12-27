package com.example.delivery.tracking.location;

import com.example.delivery.dispatch.api.CourierLocationsGrpc.CourierLocationsBlockingStub;
import com.example.delivery.dispatch.api.GetLocationRequest;
import com.example.delivery.dispatch.api.GetLocationResponse;
import com.example.delivery.tracking.location.CourierLocation.Position;
import io.github.resilience4j.bulkhead.Bulkhead;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** The only synchronous call between the services. It may fail, the tracking page may not (ADR 0004). */
@Component
public class LocationClient {

    private static final Logger log = LoggerFactory.getLogger(LocationClient.class);

    private final CourierLocationsBlockingStub locations;
    private final Bulkhead bulkhead;
    private final CircuitBreaker circuitBreaker;

    LocationClient(CourierLocationsBlockingStub locations, Bulkhead bulkhead, CircuitBreaker circuitBreaker) {
        this.locations = locations;
        this.bulkhead = bulkhead;
        this.circuitBreaker = circuitBreaker;
    }

    // #region find
    public CourierLocation find(long deliveryId) {
        try {
            return bulkhead.executeSupplier(() -> circuitBreaker.executeSupplier(() -> ask(deliveryId)));
        } catch (RuntimeException ex) {
            log.debug("No location: {}", ex.toString());
            return CourierLocation.unavailable();
        }
    }

    private CourierLocation ask(long deliveryId) {
        try {
            return CourierLocation.available(toPosition(
                    locations.getLocation(GetLocationRequest.newBuilder().setDeliveryId(deliveryId).build())));
        } catch (StatusRuntimeException ex) {
            if (ex.getStatus().getCode() == Status.Code.NOT_FOUND) {
                // A normal answer, not a fault of the other side.
                return CourierLocation.available(null);
            }
            throw ex;
        }
    }
    // #endregion find

    private static Position toPosition(GetLocationResponse response) {
        return new Position(
                response.getLatitude(),
                response.getLongitude(),
                Instant.ofEpochSecond(
                        response.getLocatedAt().getSeconds(), response.getLocatedAt().getNanos()));
    }
}
