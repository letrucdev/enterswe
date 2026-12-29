package com.example.cafe.examples.logs;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class LogDemosTest {

    @Test
    void debugIsOffByDefault(CapturedOutput output) {
        LevelsDemo.main(new String[0]);

        assertThat(output.getOut()).contains("Đơn 42 đã thanh toán").doesNotContain("Đang đọc đơn");
    }

    @Test
    void theJsonLineCarriesBothFields(CapturedOutput output) {
        FieldsDemo.main(new String[] {"--logging.structured.format.console=ecs"});

        assertThat(output.getOut().lines().filter(line -> line.contains("Đã nhận đơn")))
                .singleElement()
                .asString()
                .contains("\"requestId\":\"a1b2\"", "\"orderId\":42");
    }

    @Test
    void theCounterAddsUp(CapturedOutput output) {
        CounterDemo.main(new String[0]);

        assertThat(output.getOut()).contains("2.0");
    }

    @Test
    void aWarmFridgeIsDown(CapturedOutput output) {
        HealthDemo.main(new String[0]);

        assertThat(output.getOut()).containsSubsequence("UP", "DOWN");
    }
}
