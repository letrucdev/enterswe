package com.example.cafe.examples.tab;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import org.junit.jupiter.api.Test;

// #region test
/** The rules need no Spring and no database, so these tests take milliseconds. */
class TabTest {

    private final Tab tab = new Tab(7);

    @Test
    void theTotalFollowsTheLines() {
        tab.add("Bạc xỉu", new Money(35_000), 2);
        tab.add("Trà đào", new Money(45_000), 1);

        assertThat(tab.total()).isEqualTo(new Money(115_000));
    }

    @Test
    void aClosedTabDoesNotChange() {
        tab.add("Bạc xỉu", new Money(35_000), 1);
        tab.close();

        assertThatIllegalStateException().isThrownBy(() -> tab.add("Trà đào", new Money(45_000), 1));
        assertThatIllegalStateException().isThrownBy(tab::close);
    }

    @Test
    void impossibleValuesCannotBeCreated() {
        assertThatIllegalArgumentException().isThrownBy(() -> new Money(-1));
        assertThatIllegalArgumentException().isThrownBy(() -> tab.add("Trà đào", new Money(45_000), 0));
        assertThatIllegalStateException().isThrownBy(tab::close);
    }
}
// #endregion test
