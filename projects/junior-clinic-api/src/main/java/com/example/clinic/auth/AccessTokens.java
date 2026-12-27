package com.example.clinic.auth;

import com.example.clinic.account.Account;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Component;

@Component
public class AccessTokens {

    static final String ROLE_CLAIM = "role";

    private final JwtEncoder encoder;
    private final TokenProperties properties;
    private final Clock clock;

    public AccessTokens(JwtEncoder encoder, TokenProperties properties, Clock clock) {
        this.encoder = encoder;
        this.properties = properties;
        this.clock = clock;
    }

    public String issueFor(Account account) {
        Instant now = clock.instant();
        // Anyone holding the token can read it, so it carries no email and no name.
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(properties.issuer())
                .audience(List.of(properties.audience()))
                .subject(account.getId().toString())
                .claim(ROLE_CLAIM, account.getRole().name())
                .issuedAt(now)
                .expiresAt(now.plus(properties.accessLifetime()))
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
