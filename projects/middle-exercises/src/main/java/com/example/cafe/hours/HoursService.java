package com.example.cafe.hours;

import java.util.Optional;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class HoursService {

    private final JdbcClient jdbc;

    HoursService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region hours
    /** Spring stores what is inside the Optional. An empty one is stored as "nothing here". */
    @Cacheable(cacheNames = "hours", key = "#branch")
    public Optional<BranchHours> find(String branch) {
        return jdbc.sql("SELECT branch, opens_at, closes_at FROM branch_hours WHERE branch = ?")
                .param(branch)
                .query(BranchHours.class)
                .optional();
    }

    @Transactional
    @CacheEvict(cacheNames = "hours", key = "#hours.branch")
    public void save(BranchHours hours) {
        jdbc.sql("""
                INSERT INTO branch_hours (branch, opens_at, closes_at) VALUES (?, ?, ?)
                ON CONFLICT (branch) DO UPDATE SET opens_at = excluded.opens_at, closes_at = excluded.closes_at
                """).params(hours.branch(), hours.opensAt(), hours.closesAt()).update();
    }
    // #endregion hours
}
