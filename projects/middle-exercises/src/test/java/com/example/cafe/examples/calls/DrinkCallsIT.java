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
        caller.call("q1", "Bạc xỉu");
        caller.call("q1", "Trà đào");
        caller.call("q2", "Cold brew");

        await().untilAsserted(() -> assertThat(output)
                .contains("Pha Bạc xỉu cho q1", "Pha Trà đào cho q1", "Pha Cold brew cho q2")
                .contains("Màn hình hiện Bạc xỉu", "Màn hình hiện Trà đào", "Màn hình hiện Cold brew"));
        // One branch, one partition: the order stays.
        assertThat(output.toString().indexOf("Pha Bạc xỉu")).isLessThan(output.toString().indexOf("Pha Trà đào"));
    }

    @Test
    void aCallWithoutADrinkMovesAside(CapturedOutput output) {
        caller.call("q1", " ");
        caller.call("q1", "Đen đá");

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() -> assertThat(output)
                .contains("Cần người xem message của q1", "Pha Đen đá cho q1"));
    }
}
