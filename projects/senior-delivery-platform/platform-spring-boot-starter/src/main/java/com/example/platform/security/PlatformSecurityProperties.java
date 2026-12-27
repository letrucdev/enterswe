package com.example.platform.security;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * @param publicPaths paths anyone may read with GET. Everything else needs a token.
 */
@ConfigurationProperties("platform.security")
public record PlatformSecurityProperties(@DefaultValue List<String> publicPaths) {
}
