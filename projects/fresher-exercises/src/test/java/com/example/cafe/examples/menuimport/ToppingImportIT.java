package com.example.cafe.examples.menuimport;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.example.cafe.examples.topping.Topping;
import com.example.cafe.examples.topping.ToppingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.UnexpectedRollbackException;

/** Needs PostgreSQL: run "docker compose up -d" first. */
@SpringBootTest(webEnvironment = WebEnvironment.NONE)
class ToppingImportIT {

    @Autowired
    private ToppingImport menu;

    @Autowired
    private ToppingRepository toppings;

    @BeforeEach
    void clear() {
        toppings.deleteAllInBatch();
    }

    // #region pair
    @Test
    void withoutATransactionTheFirstRowStays() {
        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> menu.addPairWithoutTransaction("Pudding", "Pudding"));

        assertThat(toppings.count()).isEqualTo(1);
    }

    @Test
    void withATransactionNothingStays() {
        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> menu.addPair("Pudding", "Pudding"));

        assertThat(toppings.count()).isZero();
    }
    // #endregion pair

    // #region checked
    @Test
    void aCheckedExceptionStillCommits() {
        assertThatExceptionOfType(SupplierClosedException.class)
                .isThrownBy(() -> menu.addThenThrowChecked("Pudding"));

        assertThat(toppings.count()).isEqualTo(1);
    }
    // #endregion checked

    @Test
    void aSwallowedExceptionCommits() {
        menu.addThenSwallow("Pudding");

        assertThat(toppings.findAll()).extracting(Topping::getName).containsExactly("Pudding");
    }

    @Test
    void swallowingAFailedSaveStillRollsBack() {
        assertThatExceptionOfType(UnexpectedRollbackException.class)
                .isThrownBy(() -> menu.addPairThenSwallow("Pudding", "Pudding"));

        assertThat(toppings.count()).isZero();
    }

    @Test
    void selfInvocationStartsNoTransaction() {
        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> menu.addPairThroughThis("Pudding", "Pudding"));

        assertThat(toppings.count()).isEqualTo(1);
    }

    @Test
    void transactionTemplateRollsBack() {
        assertThatExceptionOfType(DataIntegrityViolationException.class)
                .isThrownBy(() -> menu.addPairWithTemplate("Pudding", "Pudding"));

        assertThat(toppings.count()).isZero();
    }
}
