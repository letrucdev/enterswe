package com.example.cafe.examples.wallet;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class Wallets {

    private final JdbcClient jdbc;

    Wallets(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region transfer
    /** Locks both rows in the order of their ids. Everyone uses the same order, so nobody waits in a circle. */
    @Transactional
    public void transfer(long from, long to, long points) {
        jdbc.sql("SELECT id FROM wallet WHERE id IN (:ids) ORDER BY id FOR UPDATE")
                .param("ids", List.of(from, to))
                .query(Long.class)
                .list();
        jdbc.sql("UPDATE wallet SET points = points - ? WHERE id = ?").params(points, from).update();
        jdbc.sql("UPDATE wallet SET points = points + ? WHERE id = ?").params(points, to).update();
    }
    // #endregion transfer
}
