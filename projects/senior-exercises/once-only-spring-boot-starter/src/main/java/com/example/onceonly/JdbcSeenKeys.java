package com.example.onceonly;

import org.springframework.jdbc.core.simple.JdbcClient;

/** Needs the table seen_key, see README. */
class JdbcSeenKeys implements SeenKeys {

    private final JdbcClient jdbc;

    JdbcSeenKeys(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region take
    @Override
    public boolean take(String key) {
        return jdbc.sql("INSERT INTO seen_key (key) VALUES (?) ON CONFLICT DO NOTHING").param(key).update() == 1;
    }
    // #endregion take

    @Override
    public void giveBack(String key) {
        jdbc.sql("DELETE FROM seen_key WHERE key = ?").param(key).update();
    }
}
