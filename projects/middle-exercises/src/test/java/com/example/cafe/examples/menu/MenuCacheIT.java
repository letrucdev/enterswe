package com.example.cafe.examples.menu;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.example.cafe.IntegrationTest;
import java.util.Collections;
import java.util.concurrent.Callable;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

class MenuCacheIT extends IntegrationTest {

    @Autowired
    private MenuService menu;

    @MockitoSpyBean
    private DrinkTable drinks;

    @BeforeEach
    void addDrink() {
        jdbc.sql("INSERT INTO drink (name, price) VALUES ('White coffee', 35000)").update();
    }

    // #region stampede
    @Test
    void oneMissAsksTheDatabaseOnce() throws Exception {
        doAnswer(call -> {
            Thread.sleep(200);
            return call.callRealMethod();
        }).when(drinks).find(anyLong());
        Callable<Drink> read = () -> menu.get(1L);

        assertThat(together(Collections.nCopies(50, read))).containsOnly(new Drink(1L, "White coffee", 35_000));

        verify(drinks, times(1)).find(1L);
    }
    // #endregion stampede

    // #region commit
    @Test
    void theOldPriceLeavesTheCacheAfterTheCommit() {
        assertThat(menu.get(1L).price()).isEqualTo(35_000);

        transaction.executeWithoutResult(status -> {
            menu.changePrice(1L, 39_000);
            // Someone reads before the commit and gets the old price. That must not put it back into the cache.
            assertThat(CompletableFuture.supplyAsync(() -> menu.get(1L)).join().price()).isEqualTo(35_000);
        });

        assertThat(menu.get(1L).price()).isEqualTo(39_000);
    }
    // #endregion commit
}
