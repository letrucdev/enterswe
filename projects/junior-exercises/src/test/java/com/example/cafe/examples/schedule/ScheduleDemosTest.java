package com.example.cafe.examples.schedule;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class ScheduleDemosTest {

    @Test
    void remindsThreeTimes(CapturedOutput output) throws InterruptedException {
        TickDemo.main(new String[0]);

        assertThat(output.getOut().split("Nhắc ủ trà", -1)).hasSize(4);
    }

    @Test
    void printsTheNextRuns(CapturedOutput output) {
        CronDemo.main(new String[0]);

        assertThat(output.getOut())
                .containsSubsequence("2027-03-02T08:00", "2027-03-01T09:30", "2027-03-08T08:00");
    }

    @Test
    void answersBeforeTheMessageIsSent(CapturedOutput output) throws InterruptedException {
        AsyncDemo.main(new String[0]);

        assertThat(output.getOut()).containsSubsequence("Trả lời khách", "Tin đã gửi");
    }

    @Test
    void theListenerRunsBeforeThePublisherContinues(CapturedOutput output) {
        EventDemo.main(new String[0]);

        assertThat(output.getOut()).containsSubsequence("Dọn bàn 3", "Đã báo xong");
    }
}
