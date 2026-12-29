package com.example.tickets.catalog;

import java.time.Duration;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.boot.cache.autoconfigure.RedisCacheManagerBuilderCustomizer;
import org.springframework.cache.annotation.CachingConfigurer;
import org.springframework.cache.interceptor.CacheErrorHandler;
import org.springframework.cache.interceptor.LoggingCacheErrorHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.BatchStrategies;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheWriter;
import org.springframework.data.redis.cache.RedisCacheWriter.TtlFunction;
import org.springframework.data.redis.connection.RedisConnectionFactory;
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
    RedisCacheManagerBuilderCustomizer catalogCacheSettings(JsonMapper json, RedisConnectionFactory redis) {
        return builder -> builder
                .cacheWriter(lockingWriter(redis))
                .transactionAware()
                .withCacheConfiguration(EVENTS, storing(EventDetails.class, json)
                        // Entries written together must not expire together.
                        .entryTtl((key, value) -> EVENTS_TTL.plusSeconds(ThreadLocalRandom.current().nextInt(60))))
                .withCacheConfiguration(AVAILABILITY, storing(Availability.class, json).entryTtl(AVAILABILITY_TTL));
    }

    /**
     * With this writer, sync = true lets one server load a missing value while the others wait. The default writer
     * ignores sync. The lock covers a whole cache, so loading must be fast. It ends by itself when a server dies.
     * Without immediateWrites an edit ends before Redis has removed the old entry, so the next read may still see it.
     */
    private static RedisCacheWriter lockingWriter(RedisConnectionFactory redis) {
        return RedisCacheWriter.create(redis, writer -> writer
                .immediateWrites()
                .batchStrategy(BatchStrategies.scan(1000))
                .enableLocking(lock -> lock
                        .sleepTime(Duration.ofMillis(10))
                        .lockTimeout(TtlFunction.just(Duration.ofSeconds(5)))));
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
