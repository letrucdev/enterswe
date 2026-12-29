package com.example.cafe.badge;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;

import com.example.cafe.IntegrationTest;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

class RevokedBadgesIT extends IntegrationTest {

    @Autowired
    private RevokedBadges revoked;

    @Test
    void leavingRevokesOnlyThatToken() throws Exception {
        String first = login();
        String second = login();

        assertThat(leave(first)).hasStatus(HttpStatus.NO_CONTENT);

        assertThat(myShift(first)).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(myShift(second)).hasStatusOk();
    }

    @Test
    void onlyExpiredRowsAreDeleted() throws Exception {
        leave(login());
        assertThat(revoked.deleteExpired()).isZero();

        clock.advance(Duration.ofMinutes(17));

        assertThat(revoked.deleteExpired()).isEqualTo(1);
    }

    @Test
    void aRevokedTokenStaysRefusedWhileTheDecoderStillAcceptsItsAge() throws Exception {
        String token = login();
        leave(token);
        // 30 seconds after expiry: inside the 60 seconds that the decoder allows for clock differences.
        clock.advance(Duration.ofMinutes(15).plusSeconds(30));

        revoked.deleteExpired();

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

    private MvcTestResult leave(String token) {
        return mvc.post().uri("/shifts/leave").header(HttpHeaders.AUTHORIZATION, "Bearer " + token).exchange();
    }

    private MvcTestResult myShift(String token) {
        return mvc.get().uri("/shifts/mine").header(HttpHeaders.AUTHORIZATION, "Bearer " + token).exchange();
    }
}
