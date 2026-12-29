package com.example.cafe.examples.jwtbasics;

import java.time.Instant;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;

public class VerifyToken {

    // #region main
    public static void main(String[] args) {
        String good = Tokens.issue("barista", Instant.now().plusSeconds(900));
        String other = Tokens.issue("manager", Instant.now().plusSeconds(900));
        // The payload of one token with the signature of another: what a forger has.
        String forged = good.substring(0, good.indexOf('.')) + "." + other.split("\\.")[1] + "." + good.split("\\.")[2];
        String old = Tokens.issue("barista", Instant.parse("2020-01-01T00:00:00Z"));

        check(good);
        check(forged);
        check(old);
    }

    static void check(String token) {
        JwtDecoder decoder = Tokens.decoder();
        try {
            System.out.println("Accepted " + decoder.decode(token).getSubject());
        } catch (JwtException ex) {
            System.out.println(ex.getMessage());
        }
    }
    // #endregion main
}
