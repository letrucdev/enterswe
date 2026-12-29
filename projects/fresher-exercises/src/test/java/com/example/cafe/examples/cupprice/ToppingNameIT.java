package com.example.cafe.examples.cupprice;

import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.example.cafe.examples.topping.Topping;
import com.example.cafe.examples.topping.ToppingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.dao.DataIntegrityViolationException;

/** Needs PostgreSQL: run "docker compose up -d" first. */
// #region integration
@SpringBootTest(webEnvironment = WebEnvironment.NONE)
class ToppingNameIT {

    @Autowired
    private ToppingRepository toppings;

    @BeforeEach
    void clear() {
        toppings.deleteAllInBatch();
    }

    @Test
    void theDatabaseRejectsATakenName() {
        toppings.save(new Topping("Pudding", 5000));

        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> toppings.save(new Topping("Pudding", 7000)));
    }
}
// #endregion integration
