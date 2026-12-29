package com.example.cafe.examples.jwtbasics;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;

public class ReadToken {

    // #region main
    public static void main(String[] args) {
        String token = Tokens.issue("barista", Instant.parse("2027-03-01T10:15:00Z"));
        System.out.println(token);

        String[] parts = token.split("\\.");
        System.out.println(decode(parts[0]));
        System.out.println(decode(parts[1]));
    }

    static String decode(String part) {
        return new String(Base64.getUrlDecoder().decode(part), StandardCharsets.UTF_8);
    }
    // #endregion main
}
