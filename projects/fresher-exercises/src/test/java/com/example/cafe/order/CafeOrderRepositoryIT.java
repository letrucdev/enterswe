package com.example.cafe.order;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

/** Needs PostgreSQL: run "docker compose up -d" first. */
@SpringBootTest(webEnvironment = WebEnvironment.NONE)
class CafeOrderRepositoryIT {

    @Autowired
    private CafeOrderRepository orders;

    @Test
    void linesAreReadableAfterTheTransactionEnded() {
        orders.deleteAll();
        CafeOrder order = new CafeOrder("Customer A");
        order.addLine("Peach tea", 2, 45_000);
        order.addLine("White coffee", 1, 35_000);
        orders.save(order);

        List<CafeOrder> found = orders.findByCustomerNameOrderById("Customer A");

        assertThat(found).singleElement().extracting(CafeOrder::total).isEqualTo(125_000L);
    }
}
