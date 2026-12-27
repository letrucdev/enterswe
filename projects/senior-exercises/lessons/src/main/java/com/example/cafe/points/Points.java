package com.example.cafe.points;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class Points {

    private static final Logger log = LoggerFactory.getLogger(Points.class);
    private static final int MAX_RESULTS = 50;

    private final JdbcClient jdbc;

    Points(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region fixed
    @Transactional
    void add(String phone, String receipt, int earned) {
        int added = jdbc.sql("""
                INSERT INTO points_entry (receipt, phone, points) VALUES (?, ?, ?) ON CONFLICT (receipt) DO NOTHING
                """).params(receipt, phone, earned).update();
        if (added == 0) {
            return;
        }
        jdbc.sql("UPDATE member_points SET points = points + ? WHERE phone = ?").params(earned, phone).update();
        log.info("Added points for receipt {}", receipt);
    }

    List<String> search(String branch, String digits) {
        return jdbc.sql("""
                SELECT phone FROM member_points
                WHERE branch = ? AND strpos(phone, ?) > 0
                ORDER BY phone LIMIT ?
                """).params(branch, digits, MAX_RESULTS).query(String.class).list();
    }
    // #endregion fixed
}
