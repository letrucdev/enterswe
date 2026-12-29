package com.example.cafe.examples.jwtbasics;

import java.time.Instant;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

public class OwnRule {

    // #region main
    public static void main(String[] args) {
        OAuth2TokenValidator<Jwt> stillWorksHere = token -> "an".equals(token.getSubject())
                ? OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token", "an has left", null))
                : OAuth2TokenValidatorResult.success();
        NimbusJwtDecoder decoder = Tokens.decoder();
        decoder.setJwtValidator(JwtValidators.createDefaultWithValidators(stillWorksHere));

        try {
            decoder.decode(Tokens.issue("an", Instant.now().plusSeconds(900)));
        } catch (JwtException ex) {
            System.out.println(ex.getMessage());
        }
    }
    // #endregion main
}
