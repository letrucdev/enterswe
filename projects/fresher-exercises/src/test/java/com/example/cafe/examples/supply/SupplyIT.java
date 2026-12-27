package com.example.cafe.examples.supply;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import jakarta.persistence.EntityManagerFactory;
import java.util.List;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.transaction.support.TransactionTemplate;

/** Needs PostgreSQL: run "docker compose up -d" first. */
@SpringBootTest(
        webEnvironment = WebEnvironment.NONE,
        properties = "spring.jpa.properties.hibernate.generate_statistics=true")
class SupplyIT {

    private static final int SUPPLIERS = 3;

    @Autowired
    private SupplierRepository suppliers;

    @Autowired
    private IngredientRepository ingredients;

    @Autowired
    private DeliveryService deliveries;

    @Autowired
    private TransactionTemplate transaction;

    @Autowired
    private EntityManagerFactory entityManagerFactory;

    private Long milkId;
    private Long sugarId;

    @BeforeEach
    void createSuppliers() {
        ingredients.deleteAllInBatch();
        suppliers.deleteAllInBatch();
        for (int i = 1; i <= SUPPLIERS; i++) {
            Supplier supplier = suppliers.save(new Supplier("Nhà cung cấp " + i));
            milkId = ingredients.save(new Ingredient(supplier, "Sữa", 10)).getId();
            sugarId = ingredients.save(new Ingredient(supplier, "Đường", 10)).getId();
        }
    }

    // #region n1
    @Test
    void readingALazyListSendsOneQueryPerSupplier() {
        assertThat(countQueries(suppliers::findAll)).isEqualTo(1 + SUPPLIERS);
    }

    @Test
    void joinFetchSendsOneQuery() {
        assertThat(countQueries(suppliers::findAllWithIngredients)).isEqualTo(1);
    }

    private long countQueries(java.util.function.Supplier<List<Supplier>> load) {
        Statistics statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
        statistics.clear();
        transaction.executeWithoutResult(status ->
                load.get().forEach(supplier -> assertThat(supplier.getIngredients()).hasSize(2)));
        return statistics.getPrepareStatementCount();
    }
    // #endregion n1

    @Test
    void derivedQueryFindsLowStock() {
        ingredients.save(new Ingredient(suppliers.findAll().getFirst(), "Trà", 2));

        assertThat(ingredients.findByStockLessThanOrderByName(5))
                .extracting(Ingredient::getName)
                .containsExactly("Trà");
    }

    // #region rollback
    @Test
    void aFailingLineUndoesTheWholeDelivery() {
        assertThatIllegalArgumentException().isThrownBy(() -> deliveries.receive(badDelivery()));

        assertThat(stockOf(milkId)).isEqualTo(10);
    }

    @Test
    void selfInvocationLeavesHalfOfTheDelivery() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> deliveries.receiveWithoutTransaction(badDelivery()));

        assertThat(stockOf(milkId)).isEqualTo(15);
    }

    private List<DeliveryLine> badDelivery() {
        return List.of(new DeliveryLine(milkId, 5), new DeliveryLine(sugarId, 0));
    }
    // #endregion rollback

    private int stockOf(Long id) {
        return ingredients.findById(id).orElseThrow().getStock();
    }
}
