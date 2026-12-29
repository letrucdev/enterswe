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
            System.out.println(prices.of("Bạc xỉu"));
            System.out.println(prices.of("Bạc xỉu"));
            prices.change("Bạc xỉu", 39_000);
            System.out.println(prices.of("Bạc xỉu"));
        }
    }

    @Bean
    CacheManager cacheManager() {
        return new ConcurrentMapCacheManager();
    }
    // #endregion main
}
