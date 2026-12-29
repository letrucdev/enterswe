package com.example.cafe.examples.threads;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class ThreadExamplesTest {

    @Test
    void theTaskRunsOnAVirtualThread(CapturedOutput output) throws Exception {
        OneVirtualThread.main(new String[0]);

        assertThat(output).contains("main: Thread[", "barista: VirtualThread[");
    }

    @Test
    void bothTasksWaitAtTheSameTime(CapturedOutput output) throws Exception {
        WaitTogether.main(new String[0]);

        assertThat(output).contains("Coffee and Cake");
        assertThat(numbers(output, "(\\d+) ms")).singleElement().satisfies(millis -> assertThat(millis).isLessThan(600));
    }

    @Test
    void theThirdCakeWaitsForAnOven(CapturedOutput output) {
        TwoOvens.main(new String[0]);

        List<Long> done = numbers(output, "after (\\d+) ms");
        assertThat(done).hasSize(4);
        assertThat(done.get(2) - done.get(0)).isGreaterThan(200);
    }

    private static List<Long> numbers(CapturedOutput output, String pattern) {
        return Pattern.compile(pattern).matcher(output).results().map(match -> Long.parseLong(match.group(1))).toList();
    }
}
