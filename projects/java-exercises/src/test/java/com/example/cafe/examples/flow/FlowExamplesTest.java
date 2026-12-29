package com.example.cafe.examples.flow;

import static com.example.cafe.Output.of;
import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class FlowExamplesTest {

    @Test
    void printsValues() {
        assertThat(of(() -> MethodBasics.main(null))).containsExactly("latte: 35000");
        assertThat(of(() -> StockStatus.main(null))).containsExactly("sold out, almost sold out, available");
        assertThat(of(() -> SizePrice.main(null))).containsExactly("30000 0");
        assertThat(of(() -> Loops.main(null))).containsExactly("Total 55000", "Item 1: 25000", "Item 2: 30000");
        assertThat(of(() -> Overloading.main(null))).containsExactly("30000", "90000");
        assertThat(of(() -> PassByValue.main(null))).containsExactly("1 mocha");
        assertThat(of(() -> TipBox.main(null)))
                .containsExactly("Each gets 8333, remainder 1", "No staff to share with");
    }
}
