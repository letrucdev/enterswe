package com.example.cafe.basics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import java.util.List;
import org.junit.jupiter.api.Test;

class SalesReportTest {

    private final SalesReport report = new SalesReport(List.of(
            new SaleItem("Peach tea", 1, 45_000),
            new SaleItem("Iced milk coffee", 2, 29_000),
            new SaleItem("Peach tea", 1, 45_000)));

    @Test
    void sumsRevenuePerDrink() {
        assertThat(report.revenue()).isEqualTo(148_000);
        assertThat(report.revenueByDrink()).containsEntry("Peach tea", 90_000L).hasSize(2);
    }

    @Test
    void bestSellerIsEmptyWithoutSales() {
        assertThat(report.bestSeller()).contains("Peach tea");
        assertThat(new SalesReport(List.of()).bestSeller()).isEmpty();
    }

    @Test
    void rejectsQuantityZero() {
        assertThatIllegalArgumentException().isThrownBy(() -> new SaleItem("Peach tea", 0, 45_000));
    }
}
