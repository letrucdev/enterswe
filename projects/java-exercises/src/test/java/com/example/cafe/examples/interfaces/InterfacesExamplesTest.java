package com.example.cafe.examples.interfaces;

import static com.example.cafe.Output.of;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class InterfacesExamplesTest {

    @Test
    void printsValues() {
        assertThat(of(() -> CashDemo.main(null))).containsExactly("Received 30000 in cash");
        assertThat(of(() -> PolymorphismDemo.main(null)))
                .containsExactly("Received 30000 in cash", "Charged 30000 to card");
        assertThat(of(() -> InheritanceDemo.main(null))).containsExactly("Item latte", "Item tea (iced)");
        assertThat(of(() -> SlipDemo.main(null))).containsExactly("== Kitchen slip ==");
        assertThat(of(() -> TillDemo.main(null))).containsExactly("Received 45000 in cash", "Charged 45000 to card");
    }

    @Test
    void deskAcceptsAFakePriceList() {
        OrderDesk desk = new OrderDesk(drink -> 1_000, amount -> "" + amount);
        assertThat(desk.order("latte", 3)).isEqualTo("3000");
    }

    @Test
    void deskUsesTheRealImplementations() {
        assertThat(new OrderDesk(new FixedPriceList(), new Cash()).order("latte", 2)).isEqualTo("Received 60000 in cash");
    }
}
