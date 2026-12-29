package com.example.tickets.catalog;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.example.tickets.IntegrationTest;
import com.example.tickets.inventory.Inventory;
import java.util.Collections;
import java.util.concurrent.Callable;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

class CrowdIT extends IntegrationTest {

    @MockitoSpyBean
    private Inventory inventory;

    // #region crowd
    @Test
    void aCrowdAsksTheDatabaseOnce() throws Exception {
        publishEvent("Music night", "Hanoi", 10);
        clearInvocations(inventory);
        Callable<Integer> reader = () -> get("/api/v1/events/1/availability", null).getResponse().getStatus();

        assertThat(together(Collections.nCopies(100, reader))).containsOnly(200);

        verify(inventory, times(1)).available(anyCollection());
    }
    // #endregion crowd
}
