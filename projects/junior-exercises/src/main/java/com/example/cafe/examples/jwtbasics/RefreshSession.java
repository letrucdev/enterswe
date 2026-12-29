package com.example.cafe.examples.jwtbasics;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import org.springframework.security.crypto.keygen.Base64StringKeyGenerator;
import org.springframework.security.crypto.keygen.StringKeyGenerator;

/** One login, kept in memory. The server keeps the hash of the current refresh token, never the token. */
public class RefreshSession {

    private final StringKeyGenerator tokens = new Base64StringKeyGenerator(32); // 32 random bytes
    private String currentHash;
    private boolean open = true;

    // #region rotate
    String rotate() {
        String token = tokens.generateKey();
        currentHash = hash(token);
        return token;
    }

    String use(String token) {
        if (!open || !hash(token).equals(currentHash)) {
            open = false; // an old token came back: somebody holds a copy
            return "401";
        }
        return rotate();
    }
    // #endregion rotate

    // #region main
    public static void main(String[] args) {
        RefreshSession session = new RefreshSession();
        String first = session.rotate();       // login: the user gets R1
        String second = session.use(first);    // the user trades R1 for R2
        System.out.println("R2 differs from R1: " + !second.equals(first));
        System.out.println(session.use(first));   // a thief sends the copied R1
        System.out.println(session.use(second));  // the user sends R2
    }
    // #endregion main

    private static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("Every JVM has SHA-256", ex);
        }
    }
}
