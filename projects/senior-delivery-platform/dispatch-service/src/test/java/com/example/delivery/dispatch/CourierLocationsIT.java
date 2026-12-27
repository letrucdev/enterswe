package com.example.delivery.dispatch;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.delivery.dispatch.api.CourierLocationsGrpc;
import com.example.delivery.dispatch.api.CourierLocationsGrpc.CourierLocationsBlockingStub;
import com.example.delivery.dispatch.api.GetLocationRequest;
import com.example.delivery.dispatch.api.GetLocationResponse;
import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.grpc.test.autoconfigure.LocalGrpcServerPort;
import org.springframework.grpc.client.interceptor.security.BearerTokenAuthenticationInterceptor;

/** Calls the real port, so the token goes through the same checks as in production. */
class CourierLocationsIT extends DispatchTestBase {

    @LocalGrpcServerPort
    private int port;

    private ManagedChannel channel;

    @BeforeEach
    void open() {
        channel = ManagedChannelBuilder.forAddress("localhost", port).usePlaintext().build();
    }

    @AfterEach
    void close() {
        channel.shutdownNow();
    }

    @Test
    void theLocationIsKnownOnlyWhileTheParcelIsOnItsWay() {
        startShift("courier1");
        request(1);
        assertThat(codeOf(service(), 1)).isEqualTo(Status.Code.NOT_FOUND);
        assigner.run();
        api.put("/api/v1/couriers/me/location", token("courier1"), "{\"latitude\": 21.03, \"longitude\": 105.85}");

        GetLocationResponse location = locations(service()).getLocation(request1());
        assertThat(location.getLatitude()).isEqualTo(21.03);

        step("courier1", 1, "pick-up");
        step("courier1", 1, "deliver");
        assertThat(codeOf(service(), 1)).isEqualTo(Status.Code.NOT_FOUND);
    }

    // #region tokens
    @Test
    void aPersonCannotCallTheInternalApi() {
        assertThat(codeOf(issuer.token("an", "OPERATOR"), 1)).isEqualTo(Status.Code.PERMISSION_DENIED);
        assertThat(codeOf(issuer.serviceToken("other-service", "something.else"), 1))
                .isEqualTo(Status.Code.PERMISSION_DENIED);
        assertThat(codeOf("not-a-token", 1)).isEqualTo(Status.Code.UNAUTHENTICATED);
    }
    // #endregion tokens

    private Status.Code codeOf(String token, long deliveryId) {
        StatusRuntimeException[] failure = new StatusRuntimeException[1];
        assertThatThrownBy(() -> locations(token)
                        .getLocation(GetLocationRequest.newBuilder().setDeliveryId(deliveryId).build()))
                .isInstanceOfSatisfying(StatusRuntimeException.class, ex -> failure[0] = ex);
        return failure[0].getStatus().getCode();
    }

    private CourierLocationsBlockingStub locations(String token) {
        return CourierLocationsGrpc.newBlockingStub(channel)
                .withInterceptors(new BearerTokenAuthenticationInterceptor(token));
    }

    private String service() {
        return issuer.serviceToken("tracking-service", "couriers.read");
    }

    private static GetLocationRequest request1() {
        return GetLocationRequest.newBuilder().setDeliveryId(1).build();
    }
}
