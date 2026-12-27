package com.example.tickets.catalog;

import java.time.Duration;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.boot.cache.autoconfigure.RedisCacheManagerBuilderCustomizer;
import org.springframework.cache.annotation.CachingConfigurer;
import org.springframework.cache.interceptor.CacheErrorHandler;
import org.springframework.cache.interceptor.LoggingCacheErrorHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.serializer.JacksonJsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext.SerializationPair;
import tools.jackson.databind.json.JsonMapper;

@Configuration(proxyBeanMethods = false)
class CatalogCaches implements CachingConfigurer {

    static final String EVENTS = "events";
    static final String AVAILABILITY = "availability";

    private static final Duration EVENTS_TTL = Duration.ofMinutes(10);
    private static final Duration AVAILABILITY_TTL = Duration.ofSeconds(2);

    // #region config
    @Bean
    RedisCacheManagerBuilderCustomizer catalogCacheSettings(JsonMapper json) {
        return builder -> builder
                .transactionAware()
                .withCacheConfiguration(EVENTS, storing(EventDetails.class, json)
                        // Entries written together must not expire together.
                        .entryTtl((key, value) -> EVENTS_TTL.plusSeconds(ThreadLocalRandom.current().nextInt(60))))
                .withCacheConfiguration(AVAILABILITY, storing(Availability.class, json).entryTtl(AVAILABILITY_TTL));
    }

    private static <T> RedisCacheConfiguration storing(Class<T> type, JsonMapper json) {
        return RedisCacheConfiguration.defaultCacheConfig()
                .disableCachingNullValues()
                .serializeValuesWith(SerializationPair.fromSerializer(new JacksonJsonRedisSerializer<>(json, type)));
    }

    /** A cache that is down makes the page slower, not unavailable. */
    @Override
    public CacheErrorHandler errorHandler() {
        return new LoggingCacheErrorHandler();
    }
    // #endregion config
}
