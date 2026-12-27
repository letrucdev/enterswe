package com.example.cafe.sale;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class SaleControllerIT extends IntegrationTest {

    @BeforeEach
    void createSales() {
        insertSale("2027-02-01T09:00", "PAID", 30_000);
        insertSale("2027-02-01T10:00", "PAID", 90_000);
        insertSale("2027-02-01T10:00", "EXPIRED", 90_000);
    }

    @Test
    void filtersByStatus() {
        assertIds("/sales?status=PAID", 2, 1);
    }

    @Test
    void equalValuesAreOrderedById() {
        assertIds("/sales", 3, 2, 1);
        assertIds("/sales?sort=HIGHEST_TOTAL", 3, 2, 1);
    }

    @Test
    void returnsOnePageAndTheTotal() {
        assertIds("/sales?size=2&page=1", 1);
        assertThat(mvc.get().uri("/sales?size=2"))
                .bodyJson()
                .extractingPath("$.totalItems")
                .isEqualTo(3);
    }

    @Test
    void rejectsAnUnknownSortAndAHugePage() {
        assertThat(mvc.get().uri("/sales?sort=password")).hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(mvc.get().uri("/sales?size=101")).hasStatus(HttpStatus.BAD_REQUEST);
    }

    private void assertIds(String uri, Object... ids) {
        assertThat(mvc.get().uri(uri)).bodyJson().extractingPath("$.items[*].id").asArray().containsExactly(ids);
    }
}
