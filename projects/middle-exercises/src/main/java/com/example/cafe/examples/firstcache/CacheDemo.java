package com.example.cafe.examples.firstcache;

import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;

@EnableCaching
public class CacheDemo {

    // #region main
    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(CacheDemo.class, Prices.class)) {
            Prices prices = context.getBean(Prices.class);
            System.out.println(prices.of("White coffee"));
            System.out.println(prices.of("White coffee"));
            prices.change("White coffee", 39_000);
            System.out.println(prices.of("White coffee"));
        }
    }

    @Bean
    CacheManager cacheManager() {
        return new ConcurrentMapCacheManager();
    }
    // #endregion main
}
