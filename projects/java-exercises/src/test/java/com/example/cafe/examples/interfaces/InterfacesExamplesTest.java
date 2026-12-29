package com.example.cafe.examples.interfaces;

import static com.example.cafe.Output.of;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class InterfacesExamplesTest {

    @Test
    void printsValues() {
        assertThat(of(() -> CashDemo.main(null))).containsExactly("Thu 30000 tiền mặt");
        assertThat(of(() -> PolymorphismDemo.main(null)))
                .containsExactly("Thu 30000 tiền mặt", "Quẹt thẻ 30000");
        assertThat(of(() -> InheritanceDemo.main(null))).containsExactly("Món latte", "Món trà (đá)");
        assertThat(of(() -> SlipDemo.main(null))).containsExactly("== Phiếu bếp ==");
        assertThat(of(() -> TillDemo.main(null))).containsExactly("Thu 45000 tiền mặt", "Quẹt thẻ 45000");
    }

    @Test
    void deskAcceptsAFakePriceList() {
        OrderDesk desk = new OrderDesk(drink -> 1_000, amount -> "" + amount);
        assertThat(desk.order("latte", 3)).isEqualTo("3000");
    }

    @Test
    void deskUsesTheRealImplementations() {
        assertThat(new OrderDesk(new FixedPriceList(), new Cash()).order("latte", 2)).isEqualTo("Thu 60000 tiền mặt");
    }
}
