package com.example.cafe.examples.menu;

import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class DrinkTable {

    private final JdbcClient jdbc;

    DrinkTable(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    Optional<Drink> find(Long id) {
        return jdbc.sql("SELECT id, name, price FROM drink WHERE id = ?").param(id).query(Drink.class).optional();
    }

    void changePrice(Long id, long price) {
        jdbc.sql("UPDATE drink SET price = ? WHERE id = ?").params(price, id).update();
    }
}
