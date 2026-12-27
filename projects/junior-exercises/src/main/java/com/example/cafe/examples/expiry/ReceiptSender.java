package com.example.cafe.examples.expiry;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class ReceiptSender {

    private static final Logger log = LoggerFactory.getLogger(ReceiptSender.class);

    // #region async
    /** Runs on another thread, and only once the payment is committed. */
    @Async
    @TransactionalEventListener
    public void send(SalePaid event) {
        log.info("Receipt for sale {} sent by {}", event.saleId(), Thread.currentThread().getName());
    }
    // #endregion async
}
