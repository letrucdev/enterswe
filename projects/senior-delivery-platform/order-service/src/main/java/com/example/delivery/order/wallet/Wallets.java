package com.example.delivery.order.wallet;

import com.example.delivery.order.OrderError;
import com.example.platform.web.BusinessException;
import java.time.Clock;
import java.time.ZoneOffset;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@Transactional
public class Wallets {

    private final JdbcClient jdbc;
    private final Clock clock;

    Wallets(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public long balance(String customerId) {
        return jdbc.sql("SELECT balance FROM wallet WHERE customer_id = ?")
                .param(customerId)
                .query(Long.class)
                .optional()
                .orElse(0L);
    }

    public long topUp(String customerId, UUID key, long amount) {
        jdbc.sql("INSERT INTO wallet (customer_id) VALUES (?) ON CONFLICT DO NOTHING").param(customerId).update();
        credit(customerId, "top-up:" + key, amount);
        return balance(customerId);
    }

    public void charge(String customerId, long deliveryId, long fee) {
        int changed = jdbc.sql("UPDATE wallet SET balance = balance - ? WHERE customer_id = ? AND balance >= ?")
                .params(fee, customerId, fee)
                .update();
        if (changed == 0) {
            throw new BusinessException(OrderError.INSUFFICIENT_BALANCE);
        }
        book(customerId, "charge:" + deliveryId, -fee);
    }

    // #region refund
    public void refund(String customerId, long deliveryId, long fee) {
        credit(customerId, "refund:" + deliveryId, fee);
    }

    private void credit(String customerId, String reference, long amount) {
        if (book(customerId, reference, amount)) {
            jdbc.sql("UPDATE wallet SET balance = balance + ? WHERE customer_id = ?").params(amount, customerId).update();
        }
    }

    /** @return false when this reference was booked before (BR-08) */
    private boolean book(String customerId, String reference, long amount) {
        return jdbc.sql("""
                INSERT INTO wallet_entry (customer_id, amount, reference, created_at) VALUES (?, ?, ?, ?)
                ON CONFLICT (reference) DO NOTHING
                """)
                .params(customerId, amount, reference, clock.instant().atOffset(ZoneOffset.UTC))
                .update() == 1;
    }
    // #endregion refund
}
