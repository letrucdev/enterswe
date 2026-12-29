package com.example.cafe.examples.topping;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import jakarta.persistence.EntityManagerFactory;
import java.util.List;
import java.util.function.Supplier;
import org.hibernate.LazyInitializationException;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.transaction.support.TransactionTemplate;

/** Needs PostgreSQL: run "docker compose up -d" first. */
// #region setup
@SpringBootTest(webEnvironment = WebEnvironment.NONE, properties = {
        "logging.level.org.hibernate.SQL=debug",
        "spring.jpa.properties.hibernate.generate_statistics=true",
        "logging.level.org.hibernate.engine.internal.StatisticalLoggingSessionEventListener=warn"})
class ToppingIT {

    @Autowired
    private ToppingRepository toppings;
    // #endregion setup

    @Autowired
    private ToppingGroupRepository groups;

    @Autowired
    private ToppingPriceService prices;

    @Autowired
    private TransactionTemplate transaction;

    @Autowired
    private EntityManagerFactory entityManagerFactory;

    @BeforeEach
    void clear() {
        toppings.deleteAllInBatch();
        groups.deleteAllInBatch();
    }

    // #region save
    @Test
    void savesAndFindsATopping() {
        Long id = toppings.save(new Topping("Tapioca pearls", 8000)).getId();

        assertThat(toppings.findById(id).orElseThrow().getName()).isEqualTo("Tapioca pearls");
    }
    // #endregion save

    @Test
    void derivedQueryReturnsCheapToppings() {
        toppings.save(new Topping("Tapioca pearls", 8000));
        toppings.save(new Topping("Cream cheese", 12000));
        toppings.save(new Topping("Coconut jelly", 6000));

        assertThat(toppings.findByPriceLessThanOrderByName(10_000))
                .extracting(Topping::getName)
                .containsExactly("Coconut jelly", "Tapioca pearls");
    }

    @Test
    void changingAManagedEntityUpdatesTheRow() {
        Long id = toppings.save(new Topping("Tapioca pearls", 8000)).getId();

        prices.raise(id, 1000);

        assertThat(toppings.findById(id).orElseThrow().getPrice()).isEqualTo(9000);
    }

    @Test
    void savingAGroupSavesItsToppingsAndRemovingDeletesTheRow() {
        createGroup("Jelly", "Coconut jelly", "Coffee jelly");

        transaction.executeWithoutResult(status ->
                groups.findByName("Jelly").getFirst().remove("Coconut jelly"));

        assertThat(toppings.findAll()).extracting(Topping::getName).containsExactly("Coffee jelly");
    }

    // #region lazy
    @Test
    void readingALazyListAfterTheTransactionFails() {
        createGroup("Jelly", "Coconut jelly");

        List<ToppingGroup> found = groups.findAll();

        assertThatExceptionOfType(LazyInitializationException.class)
                .isThrownBy(() -> found.getFirst().getToppings());
    }
    // #endregion lazy

    // #region count
    @Test
    void lazyListsSendOneQueryForEachGroup() {
        createGroup("Jelly", "Coconut jelly");
        createGroup("Cream", "Cream cheese");
        createGroup("Pearls", "Tapioca pearls");

        assertThat(countQueries(groups::findAll)).isEqualTo(4);
        assertThat(countQueries(groups::findAllWithToppings)).isEqualTo(1);
    }
    // #endregion count

    private long countQueries(Supplier<List<ToppingGroup>> load) {
        Statistics statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
        statistics.clear();
        transaction.executeWithoutResult(status -> load.get().forEach(group -> group.getToppings()));
        return statistics.getPrepareStatementCount();
    }

    private void createGroup(String name, String... toppingNames) {
        ToppingGroup group = new ToppingGroup(name);
        for (String toppingName : toppingNames) {
            group.add(toppingName, 6000);
        }
        groups.save(group);
    }
}
