package com.example.cafe.badge;

import java.time.Clock;
import java.time.Duration;
import java.time.ZoneOffset;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2ErrorCodes;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

@Component
public class RevokedBadges implements OAuth2TokenValidator<Jwt> {

    private static final OAuth2Error REVOKED =
            new OAuth2Error(OAuth2ErrorCodes.INVALID_TOKEN, "The token was revoked", null);

    /** The decoder accepts a token until this long after its expiry. */
    private static final Duration CLOCK_SKEW = Duration.ofSeconds(60);

    private final JdbcClient jdbc;
    private final Clock clock;

    public RevokedBadges(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt token) {
        boolean revoked = jdbc.sql("SELECT EXISTS (SELECT 1 FROM revoked_token WHERE token_id = ?)")
                .param(token.getId())
                .query(Boolean.class)
                .single();
        return revoked ? OAuth2TokenValidatorResult.failure(REVOKED) : OAuth2TokenValidatorResult.success();
    }

    public void revoke(Jwt token) {
        jdbc.sql("INSERT INTO revoked_token (token_id, expires_at) VALUES (?, ?) ON CONFLICT DO NOTHING")
                .params(token.getId(), token.getExpiresAt().atOffset(ZoneOffset.UTC))
                .update();
    }

    /** A row may go only when the decoder refuses its token by age alone, not at the moment the token expires. */
    public int deleteExpired() {
        return jdbc.sql("DELETE FROM revoked_token WHERE expires_at < ?")
                .param(clock.instant().minus(CLOCK_SKEW).atOffset(ZoneOffset.UTC))
                .update();
    }
}
