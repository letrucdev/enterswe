package com.example.cafe.promo;

import java.time.Clock;
import java.time.Duration;
import java.util.Optional;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
class PromoController {

    private final RequestLimit limit;

    PromoController(RequestLimit limit) {
        this.limit = limit;
    }

    // #region endpoint
    /** Guessing codes is only useful with many attempts. */
    @PostMapping("/promos/{code}")
    ResponseEntity<Boolean> redeem(@RequestHeader("Member-Id") String member, @PathVariable String code) {
        Optional<Duration> wait = limit.check(member);
        if (wait.isPresent()) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .header(HttpHeaders.RETRY_AFTER, String.valueOf(Math.ceilDiv(wait.get().toMillis(), 1000)))
                    .build();
        }
        return ResponseEntity.ok("COFFEE2027".equals(code));
    }
    // #endregion endpoint

    @Configuration(proxyBeanMethods = false)
    static class Time {

        @Bean
        Clock clock() {
            return Clock.systemUTC();
        }
    }
}
