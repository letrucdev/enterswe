package com.example.cafe.examples.login;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

class LoginIT extends IntegrationTest {

    // #region checks
    @Test
    void theApiAcceptsOnlyTokensMadeForIt() {
        assertThat(mvc.get().uri("/shifts/mine")).hasStatus(401);
        assertThat(mine(issuer.tokenForAnotherApplication("an"))).hasStatus(401);
        assertThat(mine(issuer.expiredToken("an"))).hasStatus(401);
        assertThat(mine(issuer.token("an"))).hasStatusOk();
    }
    // #endregion checks

    @Test
    void onlyAManagerAssignsShifts() {
        assertThat(assign("an", issuer.token("binh"))).hasStatus(403);
        assertThat(assign("an", issuer.token("lan", "MANAGER"))).hasStatus(204);

        assertThat(mine(issuer.token("an"))).bodyJson().isStrictlyEqualTo("[\"MONDAY\"]");
        assertThat(mine(issuer.token("binh"))).bodyJson().isStrictlyEqualTo("[]");
    }

    private MvcTestResult mine(String token) {
        return mvc.get().uri("/shifts/mine").header("Authorization", "Bearer " + token).exchange();
    }

    private MvcTestResult assign(String user, String token) {
        return mvc.put().uri("/shifts/{user}", user)
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("[\"MONDAY\"]")
                .exchange();
    }
}
