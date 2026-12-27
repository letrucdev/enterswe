package com.example.cafe.examples.giftcard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import com.example.cafe.IntegrationTest;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class GiftCardIT extends IntegrationTest {

    @Autowired
    private GiftCards cards;

    @Test
    void theBalanceIsWhatTheEventsLeave() {
        cards.issue("G-1", 200_000);
        cards.spend("G-1", 45_000, "R-1");
        cards.refund("G-1", 45_000, "R-1");
        cards.spend("G-1", 50_000, "R-2");

        assertThat(cards.balance("G-1")).isEqualTo(150_000);
        assertThatIllegalStateException().isThrownBy(() -> cards.spend("G-1", 150_001, "R-3"));
    }

    // #region race
    @Test
    void twoTillsCannotSpendTheSameMoney() throws Exception {
        cards.issue("G-1", 50_000);
        List<Callable<?>> calls = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            String receipt = "R-" + i;
            calls.add(() -> {
                try {
                    cards.spend("G-1", 20_000, receipt);
                } catch (IllegalStateException ex) {
                    // The card is empty.
                }
                return null;
            });
        }
        together(calls);

        assertThat(cards.balance("G-1")).isEqualTo(10_000);
    }
    // #endregion race
}
