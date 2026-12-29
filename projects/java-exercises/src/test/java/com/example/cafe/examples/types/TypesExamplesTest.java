package com.example.cafe.examples.types;

import static com.example.cafe.Output.of;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class TypesExamplesTest {

    @Test
    void printsValues() {
        assertThat(of(() -> Primitives.main(null))).containsExactly("3 cups, size M", "1500000 4.5 true");
        assertThat(of(() -> MoneyOverflow.main(null)))
                .containsExactly("-1794967296", "2500000000", "0.30000000000000004");
        assertThat(of(() -> References.main(null))).containsExactly("1", "2");
    }

    @Test
    void nullStopsTheProgram() {
        assertThatThrownBy(() -> of(() -> NullName.main(null))).isInstanceOf(NullPointerException.class);
    }

    @Test
    void stringExamples() {
        assertThat(of(() -> StringImmutable.main(null))).containsExactly("[ latte ]", "[LATTE]");
        assertThat(of(() -> StringEquals.main(null))).containsExactly("false", "true", "true");
        assertThat(of(() -> TextBlockMenu.main(null))).containsExactly("Drink: latte", "Price: 30000 VND");
        assertThat(of(() -> CupLabel.main(null))).containsExactly("An", "LATTE: 30000 VND");
        assertThat(CupLabel.label(null, "tea", 0)).isEqualTo("Customer\nTEA: 0 VND");
    }
}
