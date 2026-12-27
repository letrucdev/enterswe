package com.example.cafe.examples.revenue;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class RevenueReportIT extends IntegrationTest {

    @Autowired
    private RevenueReport report;

    @Test
    void daysFollowTheCafeAndEmptyDaysStay() {
        // 06:30 at the cafe is still the day before in UTC.
        insertSale("2027-02-01T06:30", "PAID", 40_000);
        insertSale("2027-02-01T23:59", "PAID", 60_000);
        insertSale("2027-02-01T12:00", "UNPAID", 999_000);
        insertSale("2027-02-03T00:00", "PAID", 10_000);

        assertThat(report.daily(LocalDate.of(2027, 2, 1), LocalDate.of(2027, 2, 3)))
                .containsExactly(
                        new DailyRevenue(LocalDate.of(2027, 2, 1), 2, 100_000),
                        new DailyRevenue(LocalDate.of(2027, 2, 2), 0, 0),
                        new DailyRevenue(LocalDate.of(2027, 2, 3), 1, 10_000));
    }
}
