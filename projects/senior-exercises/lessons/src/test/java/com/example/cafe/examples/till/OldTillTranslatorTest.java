package com.example.cafe.examples.till;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.examples.till.DrinkSold.Drink;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class OldTillTranslatorTest {

    private final OldTillTranslator translator = new OldTillTranslator();

    // #region till
    @Test
    void theCodesOfTheTillBecomeOurWords() {
        assertThat(translator.translate(new OldTillSale("CF02", "2", "1", "28/12/2026")))
                .contains(new DrinkSold(Drink.LATTE, 2, LocalDate.of(2026, 12, 28)));
    }

    @Test
    void aVoidedSaleNeverHappened() {
        assertThat(translator.translate(new OldTillSale("CF02", "2", "9", "28/12/2026"))).isEmpty();
    }

    @Test
    void anUnknownCodeIsNotGuessed() {
        assertThatThrownBy(() -> translator.translate(new OldTillSale("XX", "1", "1", "28/12/2026")))
                .isInstanceOf(UnknownTillCodeException.class);
    }
    // #endregion till
}
