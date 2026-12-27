package com.example.cafe.roster;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Component
class Roster {

    private final JdbcClient jdbc;

    Roster(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region leave
    /**
     * Two baristas may read "2 on duty" at the same moment and change two different rows. No row lock notices that.
     * SERIALIZABLE does, and rolls one of them back.
     */
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public void leave(String name) {
        int onDuty = jdbc.sql("SELECT count(*) FROM barista WHERE on_duty").query(Integer.class).single();
        if (onDuty <= 1) {
            throw new IllegalStateException("Someone must stay");
        }
        jdbc.sql("UPDATE barista SET on_duty = false WHERE name = ?").param(name).update();
    }
    // #endregion leave
}
