package com.example.delivery.system;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Starts services and connects them. Each name below is what clients inside the system would use as an address. */
final class Platform implements AutoCloseable {

    final Infra infra = new Infra();
    final Route gateway = new Route();
    final Route orders = new Route();
    final Route dispatch = new Route();
    final Route dispatchGrpc = new Route();
    final Route tracking = new Route();
    final Client customers = Client.to(gateway::url);
    /** Inside the cluster, past the gateway. */
    final Client operators = Client.to(orders::url);

    private final List<ServiceProcess> started = new ArrayList<>();

    Platform() throws Exception {
    }

    ServiceProcess monolith() throws Exception {
        return start("monolith", infra.environment("system_orders"));
    }

    ServiceProcess orderService(Map<String, String> settings) throws Exception {
        return start("order-service", with(infra.environment("system_orders"), settings));
    }

    ServiceProcess dispatchService() throws Exception {
        return start("dispatch-service", with(infra.environment("system_dispatch"),
                Map.of("DISPATCH_ASSIGN_INTERVAL", "100ms")));
    }

    ServiceProcess trackingService() throws Exception {
        return start("tracking-service", with(infra.environment("system_tracking"), Map.of(
                "DISPATCH_GRPC", "static://localhost:" + dispatchGrpc.port(),
                "DISPATCH_CLIENT_SECRET", "test")));
    }

    ServiceProcess gateway(Route tracking, Route couriers) throws Exception {
        return start("gateway", Map.of(
                "OIDC_ISSUER", infra.issuer.uri(),
                "ORDER_URL", orders.url(),
                "TRACKING_URL", tracking.url(),
                "COURIERS_URL", couriers.url()));
    }

    void topUp(String customer, long amount) throws Exception {
        Client.Answer answer = operators.post(
                "/api/v1/wallets/" + customer + "/top-ups", operator(), "{\"amount\": %d}".formatted(amount));
        if (answer.status() != 200) {
            throw new IllegalStateException(answer.toString());
        }
    }

    String operator() {
        return infra.issuer.token("operator", "OPERATOR");
    }

    JdbcClient database(String service) {
        return infra.database("system_" + service);
    }

    private ServiceProcess start(String module, Map<String, String> environment) throws Exception {
        ServiceProcess process = new ServiceProcess(module, environment, operator());
        started.add(process);
        return process;
    }

    private static Map<String, String> with(Map<String, String> environment, Map<String, String> more) {
        Map<String, String> all = new HashMap<>(environment);
        all.putAll(more);
        return all;
    }

    @Override
    public void close() throws Exception {
        started.forEach(ServiceProcess::close);
        for (Route route : List.of(gateway, orders, dispatch, dispatchGrpc, tracking)) {
            route.close();
        }
        infra.close();
    }
}
