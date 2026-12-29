package com.example.cafe.reservation;

import static com.example.cafe.reservation.CafeTableTest.window;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.OptimisticLockingFailureException;

class CafeTableIT extends IntegrationTest {

    @Autowired
    private CafeTableRepository tables;

    // #region parallel
    @Test
    void twoParallelReservationsCannotBothWin() {
        Long id = tables.save(new CafeTable(4)).getId();

        assertThatThrownBy(() -> transaction.executeWithoutResult(status -> {
            // Both see an empty table. The other one commits first.
            CafeTable table = tables.findById(id).orElseThrow();
            table.reserve("An", 2, window("09:00", "10:00"));
            CompletableFuture.runAsync(() -> reserve(id, "Binh")).join();
        })).isInstanceOf(OptimisticLockingFailureException.class);

        assertThat(jdbc.sql("SELECT guest FROM reservation").query(String.class).list()).containsExactly("Binh");
    }
    // #endregion parallel

    private void reserve(Long id, String guest) {
        transaction.executeWithoutResult(status ->
                tables.findById(id).orElseThrow().reserve(guest, 2, window("09:30", "10:30")));
    }
}
