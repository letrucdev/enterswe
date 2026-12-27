package com.example.cafe.examples.expiry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.example.cafe.IntegrationTest;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class UnpaidSalesIT extends IntegrationTest {

    @Autowired
    private UnpaidSales sales;

    // #region expire
    @Test
    void twoRunsAtOnceExpireEachSaleOnce() throws Exception {
        insertSale("2027-03-01T07:29", "UNPAID", 30_000);
        insertSale("2027-03-01T07:31", "UNPAID", 30_000);
        insertSale("2027-03-01T07:00", "PAID", 30_000);

        assertThat(twice(sales::expire)).containsExactlyInAnyOrder(1, 0);
    }
    // #endregion expire

    @Test
    void theReceiptIsSentByAnotherThread(CapturedOutput output) {
        Long id = insertSale("2027-03-01T07:59", "UNPAID", 30_000);

        assertThat(sales.pay(id)).isTrue();
        assertThat(sales.pay(id)).isFalse();

        await().atMost(Duration.ofSeconds(5))
                .untilAsserted(() -> assertThat(output).containsOnlyOnce("Receipt for sale " + id + " sent by task-"));
    }
}
