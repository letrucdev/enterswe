package com.example.requestlog;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerMapping;

// #region configuration
@AutoConfiguration
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@ConditionalOnClass(OncePerRequestFilter.class)
@ConditionalOnBooleanProperty(name = "cafe.request-log.enabled", matchIfMissing = true)
@EnableConfigurationProperties(RequestLogProperties.class)
public class RequestLogAutoConfiguration {

    /** The pattern, not the path: a path contains ids, and ids belong to people. */
    @Bean
    @ConditionalOnMissingBean
    RequestLogFormat requestLogFormat() {
        return (request, status, duration) -> "%s %s %d %d ms".formatted(
                request.getMethod(),
                request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE),
                status,
                duration.toMillis());
    }

    @Bean
    RequestLogFilter requestLogFilter(RequestLogFormat format, RequestLogProperties properties) {
        return new RequestLogFilter(format, properties.slow());
    }
}
// #endregion configuration
