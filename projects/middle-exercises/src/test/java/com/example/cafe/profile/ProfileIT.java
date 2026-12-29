package com.example.cafe.profile;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import java.util.List;
import java.util.concurrent.Callable;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class ProfileIT extends IntegrationTest {

    // #region first
    @Test
    void theFirstVisitCreatesTheProfileOnce() throws Exception {
        String token = issuer.token("an");
        Callable<Integer> visit = () -> mvc.get().uri("/profile")
                .header("Authorization", "Bearer " + token).exchange().getResponse().getStatus();

        assertThat(together(List.of(visit, visit, visit))).containsOnly(200);

        assertThat(jdbc.sql("SELECT user_id FROM profile").query(String.class).list()).containsExactly("an");
    }
    // #endregion first

    @Test
    void everyoneRenamesOnlyThemselves() {
        rename("an", "An Black Coffee");
        rename("binh", "Binh White Coffee");

        assertThat(mvc.get().uri("/profile").header("Authorization", "Bearer " + issuer.token("an")))
                .bodyJson().extractingPath("$.nickname").isEqualTo("An Black Coffee");
    }

    private void rename(String user, String nickname) {
        assertThat(mvc.put().uri("/profile")
                .header("Authorization", "Bearer " + issuer.token(user))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nickname\": \"" + nickname + "\"}")).hasStatusOk();
    }
}
