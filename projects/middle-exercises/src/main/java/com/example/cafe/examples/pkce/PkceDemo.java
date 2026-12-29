package com.example.cafe.examples.pkce;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;

/** The two values of PKCE. The verifier is the example of RFC 7636, a real one is random for every login. */
public class PkceDemo {

    // #region main
    public static void main(String[] args) throws NoSuchAlgorithmException {
        String verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
        String challenge = challengeOf(verifier);

        System.out.println(challenge);
        System.out.println(challengeOf(verifier).equals(challenge));
        System.out.println(challengeOf("a-guess-of-the-thief").equals(challenge));
    }

    static String challengeOf(String verifier) throws NoSuchAlgorithmException {
        byte[] hash = MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
    }
    // #endregion main
}
