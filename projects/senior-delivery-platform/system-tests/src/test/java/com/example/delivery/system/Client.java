package com.example.delivery.system;

import com.jayway.jsonpath.JsonPath;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.UUID;
import java.util.function.Supplier;

/** Calls the system like the app of a customer: when a connection breaks, it sends the same request again. */
record Client(HttpClient http, Supplier<String> baseUrl) {

    private static final int ATTEMPTS = 3;
    private static final int RESEND_PAUSE_MILLIS = 100;

    record Answer(int status, String body) {

        <T> T read(String path) {
            return JsonPath.read(body, path);
        }
    }

    static Client to(Supplier<String> baseUrl) {
        return new Client(
                HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(2)).build(),
                baseUrl);
    }

    Answer get(String path, String token) throws Exception {
        return send("GET", path, token, null, null);
    }

    Answer post(String path, String token, String body) throws Exception {
        return send("POST", path, token, body, UUID.randomUUID().toString());
    }

    Answer put(String path, String token, String body) throws Exception {
        return send("PUT", path, token, body, null);
    }

    Answer place(String token, String zone) throws Exception {
        return post("/api/v1/deliveries", token, """
                {"zone": "%s", "pickupAddress": "1 Hang Bai", "dropoffAddress": "2 Trang Tien"}
                """.formatted(zone));
    }

    /** An idle connection may close just when it is used again, and a client keeps several of them. */
    private HttpResponse<String> send(HttpRequest request, int attempts) throws Exception {
        try {
            return http.send(request, BodyHandlers.ofString());
        } catch (HttpTimeoutException ex) {
            throw ex;
        } catch (IOException ex) {
            if (attempts == 1) {
                throw ex;
            }
            // At once, it would probably get the next connection that is closing.
            Thread.sleep(RESEND_PAUSE_MILLIS);
            return send(request, attempts - 1);
        }
    }

    private Answer send(String method, String path, String token, String body, String key) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(URI.create(baseUrl.get() + path))
                .timeout(Duration.ofSeconds(10))
                .header("Content-Type", "application/json")
                .method(method, body == null ? BodyPublishers.noBody() : BodyPublishers.ofString(body));
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        if (key != null) {
            request.header("Idempotency-Key", key);
        }
        HttpResponse<String> response = send(request.build(), ATTEMPTS);
        return new Answer(response.statusCode(), response.body());
    }
}
