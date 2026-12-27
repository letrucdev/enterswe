package com.example.cafe.basics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import java.util.List;
import org.junit.jupiter.api.Test;

class SalesReportTest {

    private final SalesReport report = new SalesReport(List.of(
            new SaleItem("Trà đào", 1, 45_000),
            new SaleItem("Cà phê sữa đá", 2, 29_000),
            new SaleItem("Trà đào", 1, 45_000)));

    @Test
    void sumsRevenuePerDrink() {
        assertThat(report.revenue()).isEqualTo(148_000);
        assertThat(report.revenueByDrink()).containsEntry("Trà đào", 90_000L).hasSize(2);
    }

    @Test
    void bestSellerIsEmptyWithoutSales() {
        assertThat(report.bestSeller()).contains("Trà đào");
        assertThat(new SalesReport(List.of()).bestSeller()).isEmpty();
    }

    @Test
    void rejectsQuantityZero() {
        assertThatIllegalArgumentException().isThrownBy(() -> new SaleItem("Trà đào", 0, 45_000));
    }
}
