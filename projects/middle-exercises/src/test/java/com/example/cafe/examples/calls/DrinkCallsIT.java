package com.example.cafe.examples.calls;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.example.cafe.IntegrationTest;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class DrinkCallsIT extends IntegrationTest {

    @Autowired
    private DrinkCaller caller;

    @Test
    void bothGroupsGetEveryCall(CapturedOutput output) {
        caller.call("q1", "White coffee");
        caller.call("q1", "Peach tea");
        caller.call("q2", "Cold brew");

        await().untilAsserted(() -> assertThat(output)
                .contains("Making White coffee for q1", "Making Peach tea for q1", "Making Cold brew for q2")
                .contains("The screen shows White coffee", "The screen shows Peach tea", "The screen shows Cold brew"));
        // One branch, one partition: the order stays.
        assertThat(output.toString().indexOf("Making White coffee"))
                .isLessThan(output.toString().indexOf("Making Peach tea"));
    }

    @Test
    void aCallWithoutADrinkMovesAside(CapturedOutput output) {
        caller.call("q1", " ");
        caller.call("q1", "Iced black coffee");

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() -> assertThat(output)
                .contains("Someone must check the message of q1", "Making Iced black coffee for q1"));
    }
}
