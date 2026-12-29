package com.example.cafe.examples.jpabasics;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class LostUpdateTest {

    @Test
    void theSecondSaveHidesTheFirst(CapturedOutput output) {
        LostUpdate.main(new String[0]);

        assertThat(output).contains("Left: 5");
    }

    @Test
    void theVersionStopsTheSecondSave(CapturedOutput output) {
        VersionCheck.main(new String[0]);

        assertThat(output).contains("true", "false", "Left: 7");
    }

    @Test
    void aRetryThatReadsAgainKeepsBothChanges(CapturedOutput output) {
        VersionRetry.main(new String[0]);

        assertThat(output).contains("Left: 2");
    }
}
