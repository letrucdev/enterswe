package com.example.idp;

import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.oauth2.server.authorization.OAuth2TokenType;
import org.springframework.security.oauth2.server.authorization.token.JwtEncodingContext;
import org.springframework.security.oauth2.server.authorization.token.OAuth2TokenCustomizer;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

@Configuration(proxyBeanMethods = false)
class IdpConfig {

    private static final String ROLE_PREFIX = "ROLE_";

    @Bean
    UserDetailsService users(IdpProperties properties) {
        List<UserDetails> users = properties.users().entrySet().stream()
                .map(user -> User.withUsername(user.getKey())
                        .password("{noop}" + user.getKey())
                        .roles(user.getValue().toArray(String[]::new))
                        .build())
                .toList();
        return new InMemoryUserDetailsManager(users);
    }

    // #region claims
    /** Adds what the APIs check: who the token is for, and what the user may do. */
    @Bean
    OAuth2TokenCustomizer<JwtEncodingContext> accessTokenClaims(IdpProperties properties) {
        return context -> {
            if (!OAuth2TokenType.ACCESS_TOKEN.equals(context.getTokenType())) {
                return;
            }
            List<String> roles = AuthorityUtils.authorityListToSet(context.getPrincipal().getAuthorities()).stream()
                    .filter(authority -> authority.startsWith(ROLE_PREFIX))
                    .map(authority -> authority.substring(ROLE_PREFIX.length()))
                    .sorted()
                    .toList();
            context.getClaims().audience(properties.audiences()).claim("roles", roles);
        };
    }
    // #endregion claims
}
