package com.example.cafe.examples.topup;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

class TopUpIT extends IntegrationTest {

    @BeforeEach
    void createCard() {
        jdbc.sql("INSERT INTO gift_card (code, owner, balance) VALUES ('CARD-1', 'an', 50000)").update();
    }

    // #region repeat
    @Test
    void theSameKeyAddsTheMoneyOnce() throws Exception {
        UUID key = UUID.randomUUID();

        var answers = twice(() -> topUp(key, "CARD-1", 100_000));

        assertThat(answers).allSatisfy(answer -> assertThat(answer)
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.balanceAfter")
                .isEqualTo(150_000));
        assertThat(balance()).isEqualTo(150_000);
    }
    // #endregion repeat

    @Test
    void anotherKeyAddsTheMoneyAgain() {
        topUp(UUID.randomUUID(), "CARD-1", 100_000);
        topUp(UUID.randomUUID(), "CARD-1", 100_000);

        assertThat(balance()).isEqualTo(250_000);
    }

    @Test
    void aKeyCannotBeReusedForAnotherRequest() {
        UUID key = UUID.randomUUID();
        topUp(key, "CARD-1", 100_000);

        assertThat(topUp(key, "CARD-1", 999_000)).hasStatus(HttpStatus.UNPROCESSABLE_CONTENT);
        assertThat(balance()).isEqualTo(150_000);
    }

    @Test
    void anUnknownCardIsNotFound() {
        assertThat(topUp(UUID.randomUUID(), "CARD-9", 100_000)).hasStatus(HttpStatus.NOT_FOUND);
    }

    @Test
    void theKeyIsRequired() {
        assertThat(mvc.post().uri("/top-ups").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .hasStatus(HttpStatus.BAD_REQUEST);
    }

    private MvcTestResult topUp(UUID key, String card, long amount) {
        return mvc.post()
                .uri("/top-ups")
                .header("Idempotency-Key", key)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"cardCode\": \"%s\", \"amount\": %d}".formatted(card, amount))
                .exchange();
    }

    private long balance() {
        return jdbc.sql("SELECT balance FROM gift_card WHERE code = 'CARD-1'").query(Long.class).single();
    }
}
