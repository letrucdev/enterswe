package com.example.cafe.examples.meters;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class CupMetersTest {

    @Test
    void everyTagValueIsANumberOfItsOwn(CapturedOutput output) {
        CupMeters.main(new String[0]);

        assertThat(output).contains(
                "cafe.cups(COUNTER)[size='large']; count=1.0",
                "cafe.cups(COUNTER)[size='small']; count=2.0",
                "cafe.waiting(GAUGE)[]; value=1.0");
    }
}
