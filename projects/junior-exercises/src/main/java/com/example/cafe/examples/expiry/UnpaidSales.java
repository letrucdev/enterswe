package com.example.cafe.examples.expiry;

import java.time.Clock;
import java.time.Duration;
import java.time.ZoneOffset;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UnpaidSales {

    private static final Duration PAYMENT_LIMIT = Duration.ofMinutes(30);

    private final JdbcClient jdbc;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    public UnpaidSales(JdbcClient jdbc, ApplicationEventPublisher events, Clock clock) {
        this.jdbc = jdbc;
        this.events = events;
        this.clock = clock;
    }

    // #region expire
    /** One guarded UPDATE: running it twice, or on two servers at once, changes each sale once. */
    @Scheduled(cron = "${cafe.expire-cron}")
    public int expire() {
        return jdbc.sql("UPDATE sale SET status = 'EXPIRED' WHERE status = 'UNPAID' AND sold_at < ?")
                .param(clock.instant().minus(PAYMENT_LIMIT).atOffset(ZoneOffset.UTC))
                .update();
    }
    // #endregion expire

    // #region pay
    @Transactional
    public boolean pay(Long saleId) {
        boolean paid = jdbc.sql("UPDATE sale SET status = 'PAID' WHERE id = ? AND status = 'UNPAID'")
                        .param(saleId)
                        .update()
                == 1;
        if (paid) {
            events.publishEvent(new SalePaid(saleId));
        }
        return paid;
    }
    // #endregion pay
}
