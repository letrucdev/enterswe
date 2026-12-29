package com.example.cafe.examples.tray;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import org.junit.jupiter.api.Test;

class TrayTest {

    private final Tray tray = new Tray(7);

    @Test
    void cupsWithTheSameValuesAreEqual() {
        assertThat(new Cup("Bạc xỉu", 350)).isEqualTo(new Cup("Bạc xỉu", 350));
        assertThatIllegalArgumentException().isThrownBy(() -> new Cup("Bạc xỉu", 0));
    }

    @Test
    void theTrayKeepsItsRules() {
        assertThatIllegalStateException().isThrownBy(tray::handOver);
        for (int i = 0; i < 4; i++) {
            tray.add(new Cup("Trà đào", 500));
        }

        assertThatIllegalStateException().isThrownBy(() -> tray.add(new Cup("Trà đào", 500)));
        assertThat(tray.handOver()).isEqualTo(new TrayHandedOver(7, 4));
    }
}
