package com.example.delivery.system;

import java.util.Map;

/** The finished system on this computer, for the load test. */
public final class LocalSystem {

    private static final int COURIERS = 60;

    private final Platform platform;
    private final Traffic couriers;

    private LocalSystem(Platform platform) {
        this.platform = platform;
        this.couriers = new Traffic(platform.infra.issuer, platform.customers);
    }

    public static LocalSystem start(int customers) {
        try {
            Platform platform = new Platform();
            ServiceProcess orders = platform.orderService(Map.of());
            ServiceProcess dispatch = platform.dispatchService();
            ServiceProcess tracking = platform.trackingService();
            ServiceProcess gateway = platform.gateway(platform.tracking, platform.dispatch);
            platform.orders.to(orders.awaitReady().port);
            platform.dispatch.to(dispatch.awaitReady().port);
            platform.dispatchGrpc.to(dispatch.grpcPort);
            platform.tracking.to(tracking.awaitReady().port);
            platform.gateway.to(gateway.awaitReady().port);
            for (int i = 0; i < customers; i++) {
                platform.topUp("customer" + i, 100_000_000);
            }
            LocalSystem system = new LocalSystem(platform);
            system.couriers.start(0, COURIERS);
            return system;
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
    }

    public String url() {
        return platform.gateway.url();
    }

    public String token(String user) {
        return platform.infra.issuer.token(user);
    }

    public void close() {
        try {
            couriers.close();
            platform.close();
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
    }
}
