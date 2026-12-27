package com.example.clinic.auth;

import com.example.clinic.account.Role;
import org.springframework.security.oauth2.jwt.Jwt;

/** Who is calling, as the services see it. They do not know that a JWT exists. */
public record CurrentUser(Long id, Role role) {

    public static CurrentUser of(Jwt token) {
        return new CurrentUser(
                Long.valueOf(token.getSubject()), Role.valueOf(token.getClaimAsString(AccessTokens.ROLE_CLAIM)));
    }
}
