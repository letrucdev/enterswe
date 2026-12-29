package com.example.cafe.examples.pkce;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class PkceDemoTest {

    /** The challenge is the one printed in appendix B of RFC 7636. */
    @Test
    void onlyTheRealVerifierFitsTheChallenge(CapturedOutput output) throws Exception {
        PkceDemo.main(new String[0]);

        assertThat(output.getOut().lines())
                .containsExactly("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM", "true", "false");
    }

    @Test
    void theApiAcceptsOneTokenOfThree(CapturedOutput output) throws Exception {
        TokenDemo.main(new String[0]);

        assertThat(output.getOut().lines().toList()).satisfiesExactly(
                line -> assertThat(line).isEqualTo("Hello an"),
                line -> assertThat(line).contains("aud"),
                line -> assertThat(line).contains("signature"));
    }
}
