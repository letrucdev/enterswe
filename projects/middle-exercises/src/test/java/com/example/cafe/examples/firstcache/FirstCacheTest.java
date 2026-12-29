package com.example.cafe.examples.firstcache;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class FirstCacheTest {

    @Test
    void theSecondReadDoesNotAskTheDatabase(CapturedOutput output) {
        PricesByHand.main(new String[0]);

        assertThat(output.getOut().lines()).containsExactly("Asking the database", "35000", "35000");
    }

    @Test
    void aChangeEmptiesTheCache(CapturedOutput output) {
        CacheDemo.main(new String[0]);

        assertThat(output.getOut()).containsSubsequence(
                "Asking the database", "35000", "35000", "Asking the database", "39000");
    }

    @Test
    void syncLetsOneThreadAsk(CapturedOutput output) {
        StampedeDemo.main(new String[0]);

        assertThat(output.getOut()).contains("With sync: 1").doesNotContain("Without sync: 1" + System.lineSeparator());
    }
}
