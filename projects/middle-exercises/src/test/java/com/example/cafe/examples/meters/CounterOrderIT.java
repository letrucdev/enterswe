package com.example.cafe.examples.meters;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import io.micrometer.observation.ObservationRegistry;
import java.util.List;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class CounterOrderIT extends IntegrationTest {

    private static final Pattern IDS = Pattern.compile("\\[([0-9a-f]{32})-([0-9a-f]{16})].*(Order taken|Brewing done)");

    @Autowired
    private ObservationRegistry observations;

    @Test
    void twoStepsShareOneTrace(CapturedOutput output) {
        new CounterOrder(observations).order();

        List<MatchResult> lines = IDS.matcher(output).results().toList();
        assertThat(lines).hasSize(2);
        assertThat(lines.get(0).group(1)).isEqualTo(lines.get(1).group(1));
        assertThat(lines.get(0).group(2)).isNotEqualTo(lines.get(1).group(2));
    }
}
