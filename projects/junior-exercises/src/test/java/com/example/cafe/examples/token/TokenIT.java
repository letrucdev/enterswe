package com.example.cafe.examples.token;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;

import com.example.cafe.IntegrationTest;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

class TokenIT extends IntegrationTest {

    @Test
    void aTokenReplacesThePassword() throws Exception {
        assertThat(myShift(login())).hasStatusOk().hasBodyTextEqualTo("Ca làm của barista");
        assertThat(mvc.get().uri("/shifts/mine").with(httpBasic("barista", "barista-pass")))
                .hasStatus(HttpStatus.UNAUTHORIZED);
    }

    // #region tamper
    @Test
    void aChangedPayloadBreaksTheSignature() throws Exception {
        String[] parts = login().split("\\.");
        String payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        String forged = payload.replace("barista", "manager");
        parts[1] = Base64.getUrlEncoder().withoutPadding().encodeToString(forged.getBytes(StandardCharsets.UTF_8));

        assertThat(myShift(String.join(".", parts))).hasStatus(HttpStatus.UNAUTHORIZED);
    }
    // #endregion tamper

    @Test
    void aTokenExpires() throws Exception {
        String token = login();
        clock.advance(Duration.ofMinutes(16).plusSeconds(1));

        assertThat(myShift(token)).hasStatus(HttpStatus.UNAUTHORIZED);
    }

    private String login() throws Exception {
        return mvc.post()
                .uri("/token")
                .with(httpBasic("barista", "barista-pass"))
                .exchange()
                .getResponse()
                .getContentAsString();
    }

    private MvcTestResult myShift(String token) {
        return mvc.get().uri("/shifts/mine").header(HttpHeaders.AUTHORIZATION, "Bearer " + token).exchange();
    }
}
