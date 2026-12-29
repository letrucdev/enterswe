package com.example.cafe.examples.supplier;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import com.example.cafe.examples.supplier.SupplierTranslator.BeanStock;
import org.junit.jupiter.api.Test;

class SupplierTranslatorTest {

    @Test
    void theirCodesBecomeOurWords() {
        assertThat(SupplierTranslator.translate("A1")).isEqualTo(BeanStock.IN_STOCK);
        assertThat(SupplierTranslator.translate("X9")).isEqualTo(BeanStock.SOLD_OUT);
    }

    @Test
    void anUnknownCodeIsRefused() {
        assertThatIllegalArgumentException().isThrownBy(() -> SupplierTranslator.translate("B7"));
    }
}
