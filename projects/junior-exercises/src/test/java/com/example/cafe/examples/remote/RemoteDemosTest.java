package com.example.cafe.examples.remote;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class RemoteDemosTest {

    @Test
    void readsTheAnswerIntoARecord(CapturedOutput output) {
        CallDemo.main(new String[0]);

        assertThat(output.getOut()).contains("Bean[gramPrice=450]");
    }

    @Test
    void eachFailureHasItsOwnException(CapturedOutput output) {
        ErrorDemo.main(new String[0]);

        assertThat(output.getOut()).containsSubsequence("NotFound", "ServiceUnavailable", "ResourceAccessException");
    }

    @Test
    void onStatusThrowsItsOwnException(CapturedOutput output) {
        StatusDemo.main(new String[0]);

        assertThat(output.getOut()).contains("No such coffee bean");
    }

    @Test
    void givesUpOnASlowAnswer(CapturedOutput output) {
        TimeoutDemo.main(new String[0]);

        assertThat(output.getOut()).contains("Timed out: ResourceAccessException");
    }

    @Test
    void retriesUntilTheThirdCall(CapturedOutput output) {
        RetryDemo.main(new String[0]);

        assertThat(output.getOut()).containsSubsequence("Call 1", "Call 2", "Call 3", "Printed");
    }
}
