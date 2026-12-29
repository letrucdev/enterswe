package com.example.cafe.examples.firstsecurity;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** Two sides share a key. Who does not have it cannot make the signature. */
public class SignedNote {

    // #region sign
    static String sign(String body, String key) throws GeneralSecurityException {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal(body.getBytes(StandardCharsets.UTF_8)));
    }

    public static void main(String[] args) throws GeneralSecurityException {
        String signature = sign("2 latte", "key-of-the-example");
        System.out.println(signature);
        System.out.println(sign("9 latte", "key-of-the-example").equals(signature));
    }
    // #endregion sign
}
