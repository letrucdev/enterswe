package com.example.cafe.examples.firstsecurity;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.examples.firstsecurity.StockDoor.Token;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class FirstSecurityTest {

    @Test
    void onlyTheRightAudienceAndScopeOpenTheDoor() {
        assertThat(StockDoor.answer(new Token("report-service", "stock-service", Set.of("stock.read")))).isEqualTo(200);
        assertThat(StockDoor.answer(new Token("customer An", "stock-service", Set.of()))).isEqualTo(403);
        assertThat(StockDoor.answer(new Token("report-service", "mail-service", Set.of("stock.read")))).isEqualTo(401);
    }

    @Test
    void anotherTextOrAnotherKeyGivesAnotherSignature() throws Exception {
        String signature = SignedNote.sign("2 latte", "one");

        assertThat(SignedNote.sign("2 latte", "one")).isEqualTo(signature).hasSize(64);
        assertThat(SignedNote.sign("9 latte", "one")).isNotEqualTo(signature);
        assertThat(SignedNote.sign("2 latte", "two")).isNotEqualTo(signature);
    }

    @Test
    void theNameOfTheFileIsTheNameOfTheSetting(@TempDir Path folder) throws Exception {
        Files.writeString(folder.resolve("cafe.partner.password"), "one-two-three");

        try (var context = SecretFromFile.start(folder)) {
            assertThat(context.getEnvironment().getProperty("cafe.partner.password")).isEqualTo("one-two-three");
        }
    }
}
