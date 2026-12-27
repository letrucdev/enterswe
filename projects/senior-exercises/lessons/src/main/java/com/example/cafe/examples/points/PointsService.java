package com.example.cafe.examples.points;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** Waiting for review. It compiles, and it works when one person tries it. */
@Service("pointsInReview")
public class PointsService {

    private static final Logger log = LoggerFactory.getLogger(PointsService.class);

    private final JdbcClient jdbc;

    PointsService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region review
    public void add(String phone, String receipt, int earned) {
        try {
            int p = jdbc.sql("SELECT points FROM member_points WHERE phone = ?")
                    .param(phone).query(Integer.class).single();
            jdbc.sql("UPDATE member_points SET points = ? WHERE phone = ?").params(p + earned, phone).update();
            log.info("Added {} points to {}", earned, phone);
        } catch (Exception e) {
            log.error("Could not add points");
        }
    }

    public List<String> search(String branch, String digits) {
        return jdbc.sql("SELECT phone FROM member_points WHERE branch = '" + branch
                        + "' AND phone LIKE '%" + digits + "%'")
                .query(String.class).list();
    }
    // #endregion review
}
