package com.example.delivery.tracking;

import com.example.delivery.dispatch.api.CourierLocationsGrpc.CourierLocationsImplBase;
import com.example.delivery.dispatch.api.GetLocationRequest;
import com.example.delivery.dispatch.api.GetLocationResponse;
import com.google.protobuf.Timestamp;
import io.grpc.Metadata;
import io.grpc.Server;
import io.grpc.ServerBuilder;
import io.grpc.ServerCall;
import io.grpc.ServerCallHandler;
import io.grpc.ServerInterceptor;
import io.grpc.Status;
import io.grpc.stub.StreamObserver;
import java.io.IOException;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executors;

/** Stands in for dispatch-service. It can be slow, broken or without an answer. */
class FakeDispatch extends CourierLocationsImplBase implements ServerInterceptor, AutoCloseable {

    enum Mode {
        ANSWER,
        UNKNOWN,
        BROKEN
    }

    private static final Metadata.Key<String> AUTHORIZATION =
            Metadata.Key.of("authorization", Metadata.ASCII_STRING_MARSHALLER);

    private final Server server;
    final List<String> tokens = new CopyOnWriteArrayList<>();
    volatile Mode mode = Mode.ANSWER;
    volatile Duration pause = Duration.ZERO;

    FakeDispatch() throws IOException {
        server = ServerBuilder.forPort(0)
                .executor(Executors.newVirtualThreadPerTaskExecutor())
                .addService(this)
                .intercept(this)
                .build()
                .start();
    }

    int port() {
        return server.getPort();
    }

    @Override
    public <Q, A> ServerCall.Listener<Q> interceptCall(
            ServerCall<Q, A> call, Metadata headers, ServerCallHandler<Q, A> next) {
        tokens.add(String.valueOf(headers.get(AUTHORIZATION)));
        return next.startCall(call, headers);
    }

    @Override
    public void getLocation(GetLocationRequest request, StreamObserver<GetLocationResponse> answer) {
        try {
            Thread.sleep(pause);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
        switch (mode) {
            case UNKNOWN -> answer.onError(Status.NOT_FOUND.asRuntimeException());
            case BROKEN -> answer.onError(Status.INTERNAL.asRuntimeException());
            case ANSWER -> {
                answer.onNext(GetLocationResponse.newBuilder()
                        .setLatitude(21.03)
                        .setLongitude(105.85)
                        .setLocatedAt(Timestamp.newBuilder().setSeconds(1_800_000_000))
                        .build());
                answer.onCompleted();
            }
        }
    }

    @Override
    public void close() {
        server.shutdownNow();
    }
}
