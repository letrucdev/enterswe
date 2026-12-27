package com.example.delivery.order;

import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class ZoneFees {

    private final JdbcClient jdbc;

    ZoneFees(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** @return empty when the zone is not served (BR-03) */
    Optional<Long> find(String zone) {
        return jdbc.sql("SELECT fee FROM zone_fee WHERE zone = ?").param(zone).query(Long.class).optional();
    }
}
