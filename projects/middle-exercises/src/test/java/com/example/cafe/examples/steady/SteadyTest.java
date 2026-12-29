package com.example.cafe.examples.steady;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class SteadyTest {

    @Test
    void theFourthAttemptSucceeds(CapturedOutput output) {
        MilkOrder.main(new String[0]);

        assertThat(output).contains("Attempt 1", "Attempt 4", "Milk ordered").doesNotContain("Attempt 5");
    }

    @Test
    void theBreakerOpensAfterFourErrors(CapturedOutput output) {
        BreakerBySteps.main(new String[0]);

        assertThat(output).contains("3: supplier error, CLOSED", "4: supplier error, OPEN", "5: blocked, OPEN");
    }
}
