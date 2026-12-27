package com.example.requestlog;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * Settings of the request log.
 *
 * @param enabled whether to log requests at all
 * @param slow requests that take longer are logged as warnings
 */
@ConfigurationProperties("cafe.request-log")
public record RequestLogProperties(@DefaultValue("true") boolean enabled, @DefaultValue("1s") Duration slow) {
}
