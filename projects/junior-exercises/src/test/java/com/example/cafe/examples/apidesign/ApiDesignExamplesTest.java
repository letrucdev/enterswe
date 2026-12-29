package com.example.cafe.examples.apidesign;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class ApiDesignExamplesTest {

    @Test
    void anAddedFieldIsIgnoredAndARenamedOneIsLost(CapturedOutput output) {
        OldClient.main(new String[0]);

        assertThat(output).contains("Drink[name=Latte, price=45000]", "Drink[name=Latte, price=null]");
    }

    @Test
    void theSameKeyAddsTheMoneyOnce() {
        TopUpByHand card = new TopUpByHand();

        assertThat(card.topUp("K1", 100_000)).isEqualTo(150_000);
        assertThat(card.topUp("K1", 100_000)).isEqualTo(150_000);
        assertThat(card.topUp("K2", 100_000)).isEqualTo(250_000);
    }
}
