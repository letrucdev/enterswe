package com.example.cafe.hours;

import java.time.LocalTime;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Version 1 of the application. It still runs while version 2 starts. */
class OldBranches implements Branches {

    private final JdbcClient jdbc;

    OldBranches(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void save(String name, BranchHours hours) {
        jdbc.sql("""
                INSERT INTO branch (name, opening_hours) VALUES (?, ?)
                ON CONFLICT (name) DO UPDATE SET opening_hours = excluded.opening_hours
                """)
                .params(name, hours.opensAt() + "-" + hours.closesAt())
                .update();
    }

    @Override
    public BranchHours of(String name) {
        String[] hours = jdbc.sql("SELECT opening_hours FROM branch WHERE name = ?")
                .param(name)
                .query(String.class)
                .single()
                .split("-");
        return new BranchHours(LocalTime.parse(hours[0]), LocalTime.parse(hours[1]));
    }
}
