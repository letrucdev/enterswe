package com.example.cafe.examples.report;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.sales.Receipts;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class ReportIT extends IntegrationTest {

    @Autowired
    private Receipts receipts;

    @Autowired
    private DailyRevenue revenue;

    @Test
    void theReportAddsUpEverySale() {
        receipts.close("R-1", 45_000);
        receipts.close("R-2", 30_000);

        assertThat(revenue.of(LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")))).isEqualTo(75_000);
    }
}
