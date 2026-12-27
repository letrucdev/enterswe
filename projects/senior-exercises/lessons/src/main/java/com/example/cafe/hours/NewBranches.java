package com.example.cafe.hours;

import java.time.LocalTime;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Version 2 of the application. */
class NewBranches implements Branches {

    private final JdbcClient jdbc;

    NewBranches(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void save(String name, BranchHours hours) {
        jdbc.sql("""
                INSERT INTO branch (name, opens_at, closes_at) VALUES (?, ?, ?)
                ON CONFLICT (name) DO UPDATE SET opens_at = excluded.opens_at, closes_at = excluded.closes_at
                """)
                .params(name, hours.opensAt(), hours.closesAt())
                .update();
    }

    @Override
    public BranchHours of(String name) {
        return jdbc.sql("SELECT opens_at, closes_at FROM branch WHERE name = ?")
                .param(name)
                .query((row, n) -> new BranchHours(
                        row.getObject("opens_at", LocalTime.class), row.getObject("closes_at", LocalTime.class)))
                .single();
    }
}
