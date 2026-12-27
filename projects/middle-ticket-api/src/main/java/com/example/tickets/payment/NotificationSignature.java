package com.example.tickets.payment;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Component;

/** HMAC-SHA256 of the raw body, in hex. Only the gateway and this application know the secret. */
@Component
class NotificationSignature {

    private static final String ALGORITHM = "HmacSHA256";

    private final SecretKeySpec key;

    NotificationSignature(PaymentProperties properties) {
        key = new SecretKeySpec(properties.webhookSecret().getBytes(StandardCharsets.UTF_8), ALGORITHM);
    }

    // #region verify
    boolean matches(byte[] body, String signature) {
        // Compares every byte, so the time taken tells nothing about how much was right.
        return MessageDigest.isEqual(sign(body).getBytes(StandardCharsets.US_ASCII),
                signature.getBytes(StandardCharsets.US_ASCII));
    }
    // #endregion verify

    String sign(byte[] body) {
        try {
            Mac mac = Mac.getInstance(ALGORITHM);
            mac.init(key);
            return HexFormat.of().formatHex(mac.doFinal(body));
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Every JVM has " + ALGORITHM, ex);
        }
    }
}
