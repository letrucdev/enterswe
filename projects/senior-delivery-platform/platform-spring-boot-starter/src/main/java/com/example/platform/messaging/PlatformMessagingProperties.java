package com.example.platform.messaging;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * @param outboxEnabled false for a service that sends no messages and has no table for them
 * @param interval how often waiting messages are sent
 * @param batchSize how many messages one run sends at most
 */
@ConfigurationProperties("platform.messaging")
public record PlatformMessagingProperties(
        @DefaultValue("true") boolean outboxEnabled,
        @DefaultValue("200ms") Duration interval,
        @DefaultValue("200") int batchSize) {
}
