package com.example.cafe.examples.wallet;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;

class WalletIT extends IntegrationTest {

    @Autowired
    private Wallets wallets;

    @BeforeEach
    void addWallets() {
        jdbc.sql("INSERT INTO wallet (points) VALUES (1000), (1000)").update();
    }

    // #region opposite
    @Test
    void transfersInBothDirectionsDoNotBlockEachOther() throws Exception {
        List<Callable<Void>> transfers = new ArrayList<>();
        for (int i = 0; i < 100; i++) {
            transfers.add(() -> transfer(1, 2, 3));
            transfers.add(() -> transfer(2, 1, 1));
        }

        together(transfers);

        assertThat(points()).containsExactly(800L, 1200L);
    }
    // #endregion opposite

    @Test
    void aFailedTransferChangesNothing() {
        assertThatThrownBy(() -> wallets.transfer(1, 2, 1001)).isInstanceOf(DataIntegrityViolationException.class);

        assertThat(points()).containsExactly(1000L, 1000L);
    }

    private Void transfer(long from, long to, long points) {
        wallets.transfer(from, to, points);
        return null;
    }

    private List<Long> points() {
        return jdbc.sql("SELECT points FROM wallet ORDER BY id").query(Long.class).list();
    }
}
