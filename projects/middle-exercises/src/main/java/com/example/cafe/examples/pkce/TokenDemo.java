package com.example.cafe.examples.pkce;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.util.List;
import org.springframework.security.oauth2.jwt.JwtAudienceValidator;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

/** The identity provider signs with the private key. The API checks with the public key, and cannot sign. */
public class TokenDemo {

    // #region main
    public static void main(String[] args) throws NoSuchAlgorithmException {
        KeyPair keys = KeyPairGenerator.getInstance("RSA").generateKeyPair();
        KeyPair stranger = KeyPairGenerator.getInstance("RSA").generateKeyPair();

        NimbusJwtDecoder api = NimbusJwtDecoder.withPublicKey((RSAPublicKey) keys.getPublic()).build();
        api.setJwtValidator(new JwtAudienceValidator("cafe-api"));

        System.out.println(check(api, token(keys, "cafe-api")));
        System.out.println(check(api, token(keys, "another-api")));
        System.out.println(check(api, token(stranger, "cafe-api")));
    }
    // #endregion main

    // #region check
    static String check(NimbusJwtDecoder api, String token) {
        try {
            return "Hello " + api.decode(token).getSubject();
        } catch (JwtException ex) {
            return ex.getMessage();
        }
    }
    // #endregion check

    // #region token
    static String token(KeyPair keys, String audience) {
        JwtEncoder encoder = NimbusJwtEncoder
                .withKeyPair((RSAPublicKey) keys.getPublic(), (RSAPrivateKey) keys.getPrivate())
                .build();
        JwtClaimsSet claims = JwtClaimsSet.builder().subject("an").audience(List.of(audience)).build();
        return encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }
    // #endregion token
}
