package com.example.cafe;

import com.example.cafe.examples.menu.Drink;
import com.example.cafe.hours.BranchHours;
import java.time.Duration;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.boot.cache.autoconfigure.RedisCacheManagerBuilderCustomizer;
import org.springframework.cache.annotation.CachingConfigurer;
import org.springframework.cache.interceptor.CacheErrorHandler;
import org.springframework.cache.interceptor.LoggingCacheErrorHandler;
import org.springframework.cache.support.NullValue;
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
class CacheConfig implements CachingConfigurer {

    // #region config
    @Bean
    RedisCacheManagerBuilderCustomizer caches(JsonMapper json, RedisConnectionFactory redis) {
        return builder -> builder
                .cacheWriter(lockingWriter(redis))
                // An eviction inside a transaction waits for the commit.
                .transactionAware()
                .withCacheConfiguration("drinks", storing(Drink.class, json)
                        // Up to a minute more, so entries written together do not expire together.
                        .entryTtl((key, value) -> Duration.ofMinutes(10)
                                .plusSeconds(ThreadLocalRandom.current().nextInt(60))))
                .withCacheConfiguration("hours", storing(BranchHours.class, json).entryTtl(CacheConfig::hoursTtl));
    }

    private static <T> RedisCacheConfiguration storing(Class<T> type, JsonMapper json) {
        return RedisCacheConfiguration.defaultCacheConfig()
                .serializeValuesWith(SerializationPair.fromSerializer(new JacksonJsonRedisSerializer<>(json, type)));
    }

    // #endregion config

    // #region writer
    /**
     * With locking, sync = true lets one server load a missing value while the others wait. The default writer
     * ignores sync. The lock covers a whole cache, so loading must be fast. It ends by itself when a server dies.
     * By default a write returns before Redis has applied it, so the next read may still see the old value.
     */
    private static RedisCacheWriter lockingWriter(RedisConnectionFactory redis) {
        return RedisCacheWriter.create(redis, writer -> writer
                .immediateWrites()
                .batchStrategy(BatchStrategies.scan(1000))
                .enableLocking(lock -> lock
                        .sleepTime(Duration.ofMillis(10))
                        .lockTimeout(TtlFunction.just(Duration.ofSeconds(5)))));
    }

    // #endregion writer

    // #region down
    /** Without Redis every read goes to the database: slower, but it works. */
    @Override
    public CacheErrorHandler errorHandler() {
        return new LoggingCacheErrorHandler();
    }
    // #endregion down

    // #region missing
    /** "There is no such branch" is remembered too, but only for a short time. */
    private static Duration hoursTtl(Object key, Object value) {
        return value == null || value instanceof NullValue ? Duration.ofSeconds(30) : Duration.ofHours(1);
    }
    // #endregion missing
}
