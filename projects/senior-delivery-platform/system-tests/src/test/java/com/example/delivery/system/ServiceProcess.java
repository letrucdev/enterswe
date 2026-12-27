package com.example.delivery.system;

import java.io.IOException;
import java.net.ServerSocket;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/** One running instance of a packaged service. */
final class ServiceProcess implements AutoCloseable {

    private static final Duration START_LIMIT = Duration.ofSeconds(60);
    /** The folder of this module, wherever Maven was started. */
    private static final Path MODULE = folder();
    private static final AtomicInteger NUMBER = new AtomicInteger();

    private final HttpClient http = HttpClient.newHttpClient();
    private final String name;
    private final Process process;
    private final Path log;
    private final String token;
    final int port = freePort();
    final int managementPort = freePort();
    final int grpcPort = freePort();

    ServiceProcess(String module, Map<String, String> environment, String operatorToken) throws IOException {
        name = module + "-" + NUMBER.incrementAndGet();
        token = operatorToken;
        log = Files.createDirectories(MODULE.resolve("target/logs")).resolve(name + ".log");
        ProcessBuilder builder = new ProcessBuilder(
                ProcessHandle.current().info().command().orElse("java"),
                "-Xmx256m",
                "-jar",
                MODULE.resolveSibling(module).resolve("target/" + module + "-1.0.0.jar").toString());
        Map<String, String> variables = new HashMap<>(environment);
        variables.putIfAbsent("SPRING_PROFILES_ACTIVE", "default");
        variables.put("PORT", String.valueOf(port));
        variables.put("SERVER_PORT", String.valueOf(port));
        variables.put("GRPC_PORT", String.valueOf(grpcPort));
        variables.put("MANAGEMENT_SERVER_PORT", String.valueOf(managementPort));
        // Windows cannot ask a process to stop, so the test asks over HTTP. Production uses SIGTERM.
        variables.put("MANAGEMENT_ENDPOINT_SHUTDOWN_ACCESS", "unrestricted");
        variables.put("MANAGEMENT_ENDPOINTS_WEB_EXPOSURE_INCLUDE", "health,prometheus,shutdown");
        builder.environment().putAll(variables);
        process = builder.redirectErrorStream(true).redirectOutput(log.toFile()).start();
    }

    ServiceProcess awaitReady() throws Exception {
        long end = System.nanoTime() + START_LIMIT.toNanos();
        while (System.nanoTime() < end) {
            if (!process.isAlive()) {
                break;
            }
            try {
                if (management("GET", "/actuator/health/readiness") == 200) {
                    return this;
                }
            } catch (IOException ex) {
                // Not listening yet.
            }
            Thread.sleep(100);
        }
        process.destroyForcibly();
        throw new IllegalStateException(name + " did not start, see " + log.toAbsolutePath());
    }

    /** Finishes the requests it is working on, like after SIGTERM. */
    void stop() throws Exception {
        management("POST", "/actuator/shutdown");
        if (!process.waitFor(30, TimeUnit.SECONDS)) {
            process.destroyForcibly();
            throw new IllegalStateException(name + " did not stop");
        }
    }

    /** Like a crash: nothing is finished and nobody is told. */
    void kill() throws InterruptedException {
        process.destroyForcibly().waitFor();
    }

    private int management(String method, String path) throws IOException, InterruptedException {
        return http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + managementPort + path))
                        .timeout(Duration.ofSeconds(5))
                        .header("Authorization", "Bearer " + token)
                        .method(method, BodyPublishers.noBody())
                        .build(), BodyHandlers.discarding())
                .statusCode();
    }

    @Override
    public void close() {
        process.destroyForcibly();
    }

    private static Path folder() {
        try {
            URI classes = ServiceProcess.class.getProtectionDomain().getCodeSource().getLocation().toURI();
            return Path.of(classes).getParent().getParent();
        } catch (URISyntaxException ex) {
            throw new IllegalStateException(ex);
        }
    }

    private static int freePort() {
        try (ServerSocket socket = new ServerSocket(0)) {
            return socket.getLocalPort();
        } catch (IOException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
