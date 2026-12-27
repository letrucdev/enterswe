package com.example.cafe;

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
import java.time.Instant;
import java.util.Date;
import java.util.List;

/**
 * A tiny identity provider. It serves the two documents a resource server reads, so the tests go through the same
 * checks as production: signature, issuer, audience and lifetime.
 */
public class TestIssuer implements AutoCloseable {

    private final HttpServer server;
    private final RSAKey key;

    public TestIssuer() throws IOException, JOSEException {
        this(0);
    }

    /** Port 0 picks a free one. */
    public TestIssuer(int port) throws IOException, JOSEException {
        // A new key needs a new id. A server that remembers the old key then asks for the new one.
        key = new RSAKeyGenerator(2048).keyIDFromThumbprint(true).generate();
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 0);
        serve("/.well-known/openid-configuration", """
                {"issuer": "%s", "jwks_uri": "%s/jwks"}""".formatted(uri(), uri()));
        serve("/jwks", new JWKSet(key.toPublicJWK()).toString());
        server.start();
    }

    public String uri() {
        return "http://localhost:" + server.getAddress().getPort();
    }

    public String token(String user, String... roles) {
        return sign(claims(user, "cafe-api", 300, roles));
    }

    public String tokenForAnotherApplication(String user) {
        return sign(claims(user, "another-api", 300));
    }

    public String expiredToken(String user) {
        return sign(claims(user, "cafe-api", -300));
    }

    private JWTClaimsSet claims(String user, String audience, long seconds, String... roles) {
        return new JWTClaimsSet.Builder()
                .issuer(uri())
                .subject(user)
                .audience(audience)
                .claim("roles", List.of(roles))
                .issueTime(new Date())
                .expirationTime(Date.from(Instant.now().plusSeconds(seconds)))
                .build();
    }

    private String sign(JWTClaimsSet claims) {
        try {
            SignedJWT token = new SignedJWT(new JWSHeader.Builder(JWSAlgorithm.RS256).keyID(key.getKeyID()).build(), claims);
            token.sign(new RSASSASigner(key));
            return token.serialize();
        } catch (JOSEException ex) {
            throw new IllegalStateException(ex);
        }
    }

    private void serve(String path, String json) {
        byte[] body = json.getBytes(StandardCharsets.UTF_8);
        server.createContext(path, exchange -> {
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
