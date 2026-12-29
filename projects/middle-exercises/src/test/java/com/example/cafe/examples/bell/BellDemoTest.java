package com.example.cafe.examples.bell;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class BellDemoTest {

    @Test
    void theWaiterFinishesBeforeTheBarGoesOn(CapturedOutput output) {
        BellDemo.main(new String[0]);

        assertThat(output.getOut()).containsSubsequence(
                "The waiter brings white coffee to the table", "The barista makes the next cup");
    }
}
