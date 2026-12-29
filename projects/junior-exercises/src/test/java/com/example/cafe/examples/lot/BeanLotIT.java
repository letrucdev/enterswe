package com.example.cafe.examples.lot;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import jakarta.persistence.EntityManagerFactory;
import java.util.List;
import java.util.stream.IntStream;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.orm.ObjectOptimisticLockingFailureException;

class BeanLotIT extends IntegrationTest {

    @Autowired
    private BeanLotRepository lots;

    @Autowired
    private RoastingService roasting;

    @Autowired
    private EntityManagerFactory entityManagers;

    // #region stale
    @Test
    void theSecondOfTwoStaleCopiesFails() {
        Long id = lots.save(new BeanLot("Cau Dat", 1000)).getId();
        BeanLot first = lots.findById(id).orElseThrow();
        BeanLot second = lots.findById(id).orElseThrow();

        first.take(300);
        lots.save(first);
        second.take(500);

        assertThatThrownBy(() -> lots.save(second)).isInstanceOf(ObjectOptimisticLockingFailureException.class);
        assertThat(lots.findById(id).orElseThrow().getGrams()).isEqualTo(700);
    }
    // #endregion stale

    @Test
    void aRetryKeepsBothChanges() throws Exception {
        Long id = lots.save(new BeanLot("Cau Dat", 1000)).getId();

        twice(() -> {
            roasting.roast(id, 300);
            return null;
        });

        assertThat(lots.findById(id).orElseThrow().getGrams()).isEqualTo(400);
    }

    // #region batch
    @Test
    void fiftyInsertsBecomeOneBatch() {
        Statistics statistics = entityManagers.unwrap(SessionFactory.class).getStatistics();
        statistics.setStatisticsEnabled(true);
        statistics.clear();

        lots.saveAll(IntStream.range(0, 50).mapToObj(i -> new BeanLot("Lot " + i, 1000)).toList());

        // A few calls to the sequence and one INSERT, instead of 50 INSERTs.
        assertThat(statistics.getPrepareStatementCount()).isLessThanOrEqualTo(3);
    }
    // #endregion batch

    @Test
    void summarizesByOrigin() {
        lots.saveAll(List.of(new BeanLot("Cau Dat", 1000), new BeanLot("Cau Dat", 500), new BeanLot("Buon Ho", 200)));

        assertThat(lots.summarize())
                .containsExactly(new LotSummary("Buon Ho", 1, 200), new LotSummary("Cau Dat", 2, 1500));
    }
}
