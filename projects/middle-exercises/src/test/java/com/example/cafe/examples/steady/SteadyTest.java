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

        assertThat(output).contains("Lần 1", "Lần 4", "Đã đặt sữa").doesNotContain("Lần 5");
    }

    @Test
    void theBreakerOpensAfterFourErrors(CapturedOutput output) {
        BreakerBySteps.main(new String[0]);

        assertThat(output).contains("3: nhà cung cấp lỗi, CLOSED", "4: nhà cung cấp lỗi, OPEN", "5: bị chặn, OPEN");
    }
}
