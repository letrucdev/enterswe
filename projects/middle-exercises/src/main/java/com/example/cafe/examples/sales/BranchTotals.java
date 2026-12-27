package com.example.cafe.examples.sales;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class BranchTotals {

    private static final String CONSUMER = "branch-totals";

    private final JdbcClient jdbc;

    BranchTotals(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region listen
    /** Kafka may deliver a message twice. Adding an amount twice would be wrong, so the id is noted first. */
    @KafkaListener(topics = SaleProducer.TOPIC, groupId = CONSUMER)
    @Transactional
    public void on(SalePaid sale) {
        int added = jdbc.sql("INSERT INTO processed_message (consumer, message_id) VALUES (?, ?) ON CONFLICT DO NOTHING")
                .params(CONSUMER, sale.id())
                .update();
        if (added == 0) {
            return;
        }
        jdbc.sql("""
                INSERT INTO branch_total (branch, amount) VALUES (?, ?)
                ON CONFLICT (branch) DO UPDATE SET amount = branch_total.amount + excluded.amount
                """).params(sale.branch(), sale.amount()).update();
    }
    // #endregion listen
}
