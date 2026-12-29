package com.example.cafe.examples.jwtbasics;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class JwtExamplesTest {

    @Test
    void anyoneReadsThePayload(CapturedOutput output) {
        ReadToken.main(new String[0]);

        assertThat(output).contains("\"alg\":\"HS256\"", "\"sub\":\"barista\"");
    }

    @Test
    void onlyTheUntouchedAndUnexpiredTokenPasses(CapturedOutput output) {
        VerifyToken.main(new String[0]);

        assertThat(output).contains("Accepted barista", "Invalid signature", "Jwt expired at 2020-01-01T00:00:00Z")
                .doesNotContain("Accepted manager");
    }

    @Test
    void anOwnRuleRefusesAGoodSignature(CapturedOutput output) {
        OwnRule.main(new String[0]);

        assertThat(output).contains("an has left");
    }

    @Test
    void theDemoTradesATokenAndThenRefusesTheOldOne(CapturedOutput output) {
        RefreshSession.main(new String[0]);

        assertThat(output).contains("R2 differs from R1: true", "401");
    }

    @Test
    void aReusedRefreshTokenEndsTheSession() {
        RefreshSession session = new RefreshSession();
        String first = session.rotate();
        String second = session.use(first);

        assertThat(session.use(first)).isEqualTo("401");
        assertThat(session.use(second)).isEqualTo("401");
    }
}
