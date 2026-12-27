package com.example.delivery.test;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.function.Supplier;

/** A tiny identity provider for people and for services, so tests go through the same checks as production. */
public class TestIssuer implements AutoCloseable {

    public static final String AUDIENCE = "delivery";

    private final HttpServer server;
    private final RSAKey key;
    /** How long a service waits for its token. */
    public volatile Duration tokenPause = Duration.ZERO;

    public TestIssuer() throws IOException, JOSEException {
        this(0);
    }

    /** Port 0 picks a free one. */
    public TestIssuer(int port) throws IOException, JOSEException {
        // A new key needs a new id. A server that remembers the old key then asks for the new one.
        key = new RSAKeyGenerator(2048).keyIDFromThumbprint(true).generate();
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        serve("/.well-known/openid-configuration", () -> """
                {"issuer": "%1$s", "jwks_uri": "%1$s/jwks", "token_endpoint": "%1$s/oauth2/token",
                 "authorization_endpoint": "%1$s/oauth2/authorize", "subject_types_supported": ["public"]}
                """.formatted(uri()));
        serve("/jwks", () -> new JWKSet(key.toPublicJWK()).toString());
        // Client credentials. Every client of the tests may have this scope.
        serve("/oauth2/token", () -> {
            pause(tokenPause);
            return """
                    {"access_token": "%s", "token_type": "Bearer", "expires_in": 300, "scope": "couriers.read"}
                    """.formatted(serviceToken("tracking-service", "couriers.read"));
        });
        server.start();
    }

    public String uri() {
        return "http://localhost:" + server.getAddress().getPort();
    }

    public String token(String user, String... roles) {
        return sign(claims(user, AUDIENCE).claim("roles", List.of(roles)).build());
    }

    public String serviceToken(String client, String scope) {
        return sign(claims(client, AUDIENCE).claim("scope", scope).build());
    }

    public String tokenForAnotherApplication(String user) {
        return sign(claims(user, "another-api").build());
    }

    private JWTClaimsSet.Builder claims(String subject, String audience) {
        return new JWTClaimsSet.Builder()
                .issuer(uri())
                .subject(subject)
                .audience(audience)
                .issueTime(new Date())
                .expirationTime(Date.from(Instant.now().plusSeconds(300)));
    }

    private String sign(JWTClaimsSet claims) {
        try {
            JWSHeader header = new JWSHeader.Builder(JWSAlgorithm.RS256).keyID(key.getKeyID()).build();
            SignedJWT token = new SignedJWT(header, claims);
            token.sign(new RSASSASigner(key));
            return token.serialize();
        } catch (JOSEException ex) {
            throw new IllegalStateException(ex);
        }
    }

    private static void pause(Duration duration) {
        try {
            Thread.sleep(duration);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    private void serve(String path, Supplier<String> json) {
        server.createContext(path, exchange -> {
            byte[] body = json.get().getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
    }

    @Override
    public void close() {
        server.stop(0);
    }
}
