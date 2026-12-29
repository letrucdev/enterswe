package com.example.cafe.examples.authzbasics;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.security.core.context.SecurityContextHolder;

@ExtendWith(OutputCaptureExtension.class)
class PriceBoardDemoTest {

    @AfterEach
    void signOut() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void aBaristaReadsOnlyTheirOwnTips(CapturedOutput output) {
        PriceBoardDemo.main(new String[0]);

        assertThat(output).containsSubsequence("Access Denied", "Tips of an", "Access Denied")
                .doesNotContain("Price board updated", "Tips of binh");
    }
}
