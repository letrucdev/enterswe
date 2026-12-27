package com.example.delivery.monolith;

import java.time.Clock;
import java.time.ZoneOffset;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
class Wallets {

    private final JdbcClient jdbc;
    private final Clock clock;

    Wallets(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    long balance(String customerId) {
        return jdbc.sql("SELECT balance FROM wallet WHERE customer_id = ?")
                .param(customerId)
                .query(Long.class)
                .optional()
                .orElse(0L);
    }

    @Transactional
    public long topUp(String customerId, UUID key, long amount) {
        jdbc.sql("INSERT INTO wallet (customer_id) VALUES (?) ON CONFLICT DO NOTHING").param(customerId).update();
        String reference = "top-up:" + key;
        if (!credit(customerId, reference, amount) && bookedAmount(customerId, reference) != amount) {
            throw new BusinessException(ErrorCode.KEY_REUSED);
        }
        return balance(customerId);
    }

    @Transactional
    public void charge(String customerId, long deliveryId, long fee) {
        int changed = jdbc.sql("UPDATE wallet SET balance = balance - ? WHERE customer_id = ? AND balance >= ?")
                .params(fee, customerId, fee)
                .update();
        if (changed == 0) {
            throw new BusinessException(ErrorCode.INSUFFICIENT_BALANCE);
        }
        book(customerId, "charge:" + deliveryId, -fee);
    }

    @Transactional
    public void refund(String customerId, long deliveryId, long fee) {
        credit(customerId, "refund:" + deliveryId, fee);
    }

    private boolean credit(String customerId, String reference, long amount) {
        boolean booked = book(customerId, reference, amount);
        if (booked) {
            jdbc.sql("UPDATE wallet SET balance = balance + ? WHERE customer_id = ?").params(amount, customerId).update();
        }
        return booked;
    }

    /** @return false when this reference of the customer was booked before */
    private boolean book(String customerId, String reference, long amount) {
        return jdbc.sql("""
                INSERT INTO wallet_entry (customer_id, amount, reference, created_at) VALUES (?, ?, ?, ?)
                ON CONFLICT (customer_id, reference) DO NOTHING
                """)
                .params(customerId, amount, reference, clock.instant().atOffset(ZoneOffset.UTC))
                .update() == 1;
    }

    private long bookedAmount(String customerId, String reference) {
        return jdbc.sql("SELECT amount FROM wallet_entry WHERE customer_id = ? AND reference = ?")
                .params(customerId, reference)
                .query(Long.class)
                .single();
    }
}
