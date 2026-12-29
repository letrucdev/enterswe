package com.example.cafe.bestseller;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import java.time.YearMonth;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class BestSellerReportIT extends IntegrationTest {

    private static final YearMonth FEBRUARY = YearMonth.of(2027, 2);

    @Autowired
    private BestSellerReport report;

    @BeforeEach
    void createSales() {
        jdbc.sql("INSERT INTO drink (name) VALUES ('Latte'), ('Peach tea'), ('Cacao')").update();
        // Midnight on 1 February at the cafe is still January in UTC.
        addLine(insertSale("2027-02-01T00:00", "PAID", 90_000), 1, 2, 45_000);
        addLine(insertSale("2027-02-28T23:59", "PAID", 40_000), 1, 1, 40_000);
        addLine(insertSale("2027-02-10T10:00", "PAID", 175_000), 2, 5, 35_000);
        addLine(insertSale("2027-02-10T10:00", "EXPIRED", 900_000), 3, 20, 45_000);
        addLine(insertSale("2027-03-01T00:00", "PAID", 900_000), 3, 20, 45_000);
    }

    @Test
    void ranksThePaidSalesOfTheMonth() {
        assertThat(report.top(FEBRUARY, 10))
                .containsExactly(new BestSeller("Peach tea", 5, 175_000), new BestSeller("Latte", 3, 130_000));
    }

    @Test
    void returnsNoMoreThanTheLimit() {
        assertThat(report.top(FEBRUARY, 1)).extracting(BestSeller::name).containsExactly("Peach tea");
    }

    private void addLine(Long saleId, long drinkId, int quantity, long unitPrice) {
        jdbc.sql("INSERT INTO sale_line (sale_id, drink_id, quantity, unit_price) VALUES (?, ?, ?, ?)")
                .params(saleId, drinkId, quantity, unitPrice)
                .update();
    }
}
