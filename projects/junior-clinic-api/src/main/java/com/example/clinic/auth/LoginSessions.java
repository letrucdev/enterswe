package com.example.clinic.auth;

import com.example.clinic.error.BusinessException;
import com.example.clinic.error.ErrorCode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.keygen.Base64StringKeyGenerator;
import org.springframework.security.crypto.keygen.StringKeyGenerator;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** One row per login. A refresh token is "session id.secret", and only the hash of the secret is stored. */
@Component
public class LoginSessions {

    private static final int SECRET_BYTES = 32;

    private final StringKeyGenerator secrets =
            new Base64StringKeyGenerator(Base64.getUrlEncoder().withoutPadding(), SECRET_BYTES);
    private final JdbcClient jdbc;
    private final TokenProperties properties;
    private final Clock clock;

    public LoginSessions(JdbcClient jdbc, TokenProperties properties, Clock clock) {
        this.jdbc = jdbc;
        this.properties = properties;
        this.clock = clock;
    }

    public String open(Long accountId) {
        UUID id = UUID.randomUUID();
        String secret = secrets.generateKey();
        jdbc.sql("""
                INSERT INTO login_session (id, account_id, token_hash, expires_at)
                VALUES (:id, :accountId, :hash, :expiresAt)
                """)
                .param("id", id)
                .param("accountId", accountId)
                .param("hash", hash(secret))
                .param("expiresAt", utc(clock.instant().plus(properties.sessionLifetime())))
                .update();
        return new RefreshToken(id, secret).toString();
    }

    // #region rotate
    /** Swaps the secret in one statement, so of two parallel calls only one finds the old hash. */
    @Transactional(noRollbackFor = BusinessException.class)
    public Rotation rotate(String presented) {
        RefreshToken token = parse(presented);
        String newSecret = secrets.generateKey();
        Optional<Long> accountId = jdbc.sql("""
                UPDATE login_session
                SET token_hash = :newHash
                WHERE id = :id AND token_hash = :oldHash AND expires_at > :now
                RETURNING account_id
                """)
                .param("newHash", hash(newSecret))
                .param("id", token.sessionId())
                .param("oldHash", hash(token.secret()))
                .param("now", utc(clock.instant()))
                .query(Long.class)
                .optional();
        if (accountId.isEmpty()) {
            // Expired, or an old token came back: a thief or the owner holds a copy. End the session for both.
            close(token.sessionId());
            throw new BusinessException(ErrorCode.REFRESH_TOKEN_INVALID);
        }
        return new Rotation(accountId.get(), new RefreshToken(token.sessionId(), newSecret).toString());
    }
    // #endregion rotate

    public void close(String presented) {
        close(parse(presented).sessionId());
    }

    private void close(UUID sessionId) {
        jdbc.sql("DELETE FROM login_session WHERE id = :id").param("id", sessionId).update();
    }

    private static RefreshToken parse(String presented) {
        String[] parts = presented.split("\\.", 2);
        try {
            return new RefreshToken(UUID.fromString(parts[0]), parts[1]);
        } catch (IllegalArgumentException | ArrayIndexOutOfBoundsException ex) {
            throw new BusinessException(ErrorCode.REFRESH_TOKEN_INVALID);
        }
    }

    /** A fast hash is enough: the secret is 256 random bits, so there is nothing to guess. */
    private static String hash(String secret) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(secret.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("Every JVM has SHA-256", ex);
        }
    }

    private static OffsetDateTime utc(Instant instant) {
        return instant.atOffset(ZoneOffset.UTC);
    }

    public record Rotation(Long accountId, String refreshToken) {
    }

    private record RefreshToken(UUID sessionId, String secret) {

        @Override
        public String toString() {
            return sessionId + "." + secret;
        }
    }
}
