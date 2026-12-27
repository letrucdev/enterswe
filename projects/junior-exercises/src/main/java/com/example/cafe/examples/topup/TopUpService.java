package com.example.cafe.examples.topup;

import com.example.cafe.examples.topup.TopUpController.TopUpReceipt;
import com.example.cafe.examples.topup.TopUpController.TopUpRequest;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TopUpService {

    private final JdbcClient jdbc;

    public TopUpService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region topup
    @Transactional
    public TopUpReceipt topUp(UUID key, TopUpRequest request) {
        // A second request with this key waits here until the first one commits, then inserts nothing.
        int inserted = jdbc.sql("""
                INSERT INTO top_up (idempotency_key, card_code, amount)
                VALUES (?, ?, ?)
                ON CONFLICT (idempotency_key) DO NOTHING
                """)
                .params(key, request.cardCode(), request.amount())
                .update();
        if (inserted == 0) {
            return replay(key, request);
        }

        long balance = jdbc.sql("UPDATE gift_card SET balance = balance + ? WHERE code = ? RETURNING balance")
                .params(request.amount(), request.cardCode())
                .query(Long.class)
                .single();
        jdbc.sql("UPDATE top_up SET balance_after = ? WHERE idempotency_key = ?")
                .params(balance, key)
                .update();
        return new TopUpReceipt(request.cardCode(), request.amount(), balance);
    }

    private TopUpReceipt replay(UUID key, TopUpRequest request) {
        TopUpReceipt first = jdbc.sql("""
                SELECT card_code, amount, balance_after FROM top_up WHERE idempotency_key = ?
                """)
                .param(key)
                .query(TopUpReceipt.class)
                .single();
        if (!first.cardCode().equals(request.cardCode()) || first.amount() != request.amount()) {
            throw new KeyReusedException();
        }
        return first;
    }
    // #endregion topup
}
