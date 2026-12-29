package com.example.cafe.examples.menuboard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class MenuBoardTest {

    private static final String[] NO_ARGS = {};

    @Test
    void recordPrintsItsFields(CapturedOutput output) {
        RecordDemo.main(NO_ARGS);
        assertThat(output.getOut().lines()).containsExactly("Cup[drink=Trà đào, price=45000]", "45000", "true");
    }

    @Test
    void recordRejectsAPriceOfZero() {
        assertThatIllegalArgumentException().isThrownBy(() -> new Cup("Đen đá", 0));
    }

    @Test
    void lambdaAndMethodReferenceImplementTheInterface(CapturedOutput output) {
        LambdaDemo.main(NO_ARGS);
        assertThat(output.getOut().lines()).containsExactly("20000", "36000");
    }

    @Test
    void streamLeavesTheSourceUnchanged(CapturedOutput output) {
        StreamDemo.main(NO_ARGS);
        assertThat(output.getOut().lines()).containsExactly("[Đen đá, Bạc xỉu]", "3");
    }

    @Test
    void nothingRunsBeforeTheTerminalOperation(CapturedOutput output) {
        LazyDemo.main(NO_ARGS);
        assertThat(output.getOut().lines())
                .containsExactly("chưa có gì chạy", "filter Đen đá", "filter Trà đào", "[Trà đào]");
    }

    @Test
    void sumsGroupsAndPicksTheBest(CapturedOutput output) {
        TotalsDemo.main(NO_ARGS);
        assertThat(output.getOut().lines()).containsExactly("95000", "{Trà đào=45000, Đen đá=50000}", "Đen đá");
    }

    @Test
    void optionalHandlesAMissingDrink(CapturedOutput output) {
        OptionalDemo.main(NO_ARGS);
        assertThat(output.getOut().lines())
                .containsExactly("Optional[25000]", "Optional.empty", "0", "Đen đá");
    }

    @Test
    void printsTimesAndDurations(CapturedOutput output) {
        TimeDemo.main(NO_ARGS);
        assertThat(output.getOut().lines()).containsExactly("true", "PT5H", "PT11H", "BAR");
    }
}
