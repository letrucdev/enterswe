package com.example.delivery.dispatch.grpc;

import com.example.delivery.dispatch.CourierService;
import com.example.delivery.dispatch.Location;
import com.example.delivery.dispatch.api.CourierLocationsGrpc.CourierLocationsImplBase;
import com.example.delivery.dispatch.api.GetLocationRequest;
import com.example.delivery.dispatch.api.GetLocationResponse;
import com.google.protobuf.Timestamp;
import io.grpc.Status;
import io.grpc.stub.StreamObserver;
import java.util.Optional;
import org.springframework.grpc.server.service.GrpcService;

// #region service
@GrpcService
class CourierLocationsGrpcService extends CourierLocationsImplBase {

    private final CourierService couriers;

    CourierLocationsGrpcService(CourierService couriers) {
        this.couriers = couriers;
    }

    @Override
    public void getLocation(GetLocationRequest request, StreamObserver<GetLocationResponse> answer) {
        Optional<Location> location = couriers.locationFor(request.getDeliveryId());
        if (location.isEmpty()) {
            answer.onError(Status.NOT_FOUND.asRuntimeException());
            return;
        }
        answer.onNext(toResponse(location.get()));
        answer.onCompleted();
    }
    // #endregion service

    private static GetLocationResponse toResponse(Location location) {
        return GetLocationResponse.newBuilder()
                .setLatitude(location.latitude())
                .setLongitude(location.longitude())
                .setLocatedAt(Timestamp.newBuilder()
                        .setSeconds(location.locatedAt().getEpochSecond())
                        .setNanos(location.locatedAt().getNano()))
                .build();
    }
}
