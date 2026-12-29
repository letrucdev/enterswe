package com.example.cafe.examples.remote;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/** A tiny bean supplier that runs inside the same program, so the examples need no network. */
final class Supplier implements AutoCloseable {

    private final HttpServer server;

    private Supplier(HttpServer server) {
        this.server = server;
    }

    static Supplier start() {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            answer(server, "/beans/arabica", 200, "{\"gramPrice\": 450}", Duration.ZERO);
            answer(server, "/beans/unknown", 404, "", Duration.ZERO);
            answer(server, "/beans/broken", 503, "", Duration.ZERO);
            answer(server, "/beans/slow", 200, "{\"gramPrice\": 450}", Duration.ofMillis(500));
            server.start();
            return new Supplier(server);
        } catch (IOException ex) {
            throw new IllegalStateException(ex);
        }
    }

    String url() {
        return "http://127.0.0.1:" + server.getAddress().getPort();
    }

    @Override
    public void close() {
        server.stop(0);
    }

    private static void answer(HttpServer server, String path, int status, String body, Duration delay) {
        server.createContext(path, exchange -> {
            try {
                Thread.sleep(delay);
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
            }
            byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(status, bytes.length == 0 ? -1 : bytes.length);
            exchange.getResponseBody().write(bytes);
            exchange.close();
        });
    }
}
