package com.example.tickets.ordering;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
class OrderExpiryJob {

    private static final Logger log = LoggerFactory.getLogger(OrderExpiryJob.class);

    private final OrderExpiry expiry;

    OrderExpiryJob(OrderExpiry expiry) {
        this.expiry = expiry;
    }

    /** One transaction per batch, so the stock rows are never locked for long. */
    @Scheduled(fixedDelayString = "${tickets.order.expiry-interval}")
    void run() {
        int total = 0;
        for (int expired = expiry.expireBatch(); expired > 0; expired = expiry.expireBatch()) {
            total += expired;
        }
        if (total > 0) {
            log.info("Expired {} orders", total);
        }
    }
}
