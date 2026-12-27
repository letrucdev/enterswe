package com.example.clinic.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import java.util.Base64;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("clinic.token")
public record TokenProperties(
        @NotBlank String issuer,
        @NotBlank String audience,
        @NotBlank String secret,
        @NotNull Duration accessLifetime,
        @NotNull Duration sessionLifetime) {

    private static final int MIN_SECRET_BYTES = 32;

    SecretKey signingKey() {
        byte[] key = Base64.getDecoder().decode(secret);
        if (key.length < MIN_SECRET_BYTES) {
            throw new IllegalStateException("clinic.token.secret needs at least " + MIN_SECRET_BYTES + " bytes");
        }
        return new SecretKeySpec(key, "HmacSHA256");
    }

    /** A record prints every component by default, the secret included. */
    @Override
    public String toString() {
        return "TokenProperties[issuer=" + issuer + ", audience=" + audience + "]";
    }
}
