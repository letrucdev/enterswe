package com.example.cafe.signing;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

class Signatures {

    private static final String ALGORITHM = "HmacSHA256";
    private static final char SEPARATOR = '=';

    private final SigningKeys keys;

    Signatures(SigningKeys keys) {
        this.keys = keys;
    }

    // #region sign
    /** The name of the key travels with the signature, so the receiver knows which one to use. */
    String sign(String body) {
        return keys.active() + SEPARATOR + HexFormat.of().formatHex(hmac(keys.keys().get(keys.active()), body));
    }

    boolean isValid(String body, String signature) {
        int separator = signature.indexOf(SEPARATOR);
        if (separator < 0) {
            return false;
        }
        String key = keys.keys().get(signature.substring(0, separator));
        if (key == null) {
            return false;
        }
        String expected = HexFormat.of().formatHex(hmac(key, body));
        // Takes the same time for every wrong signature.
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.US_ASCII),
                signature.substring(separator + 1).getBytes(StandardCharsets.US_ASCII));
    }
    // #endregion sign

    private static byte[] hmac(String key, String body) {
        try {
            Mac mac = Mac.getInstance(ALGORITHM);
            mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), ALGORITHM));
            return mac.doFinal(body.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
