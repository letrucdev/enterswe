package com.example.cafe.pricefeed;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

class PriceChangedTest {

    private static final Path SAMPLES = Path.of("src/test/resources/price-changed");

    private final JsonMapper json = JsonMapper.builder().build();

    // #region versions
    /** Each file is a message that was really sent once. Nobody edits them, a new version adds a file. */
    @ParameterizedTest
    @ValueSource(strings = {"v1", "v2", "from-the-future"})
    void everyMessageEverSentCanBeRead(String sample) throws Exception {
        PriceChanged event = json.readValue(Files.readString(SAMPLES.resolve(sample + ".json")), PriceChanged.class);

        assertThat(event).isEqualTo(new PriceChanged("LATTE", 45_000, "VND"));
    }

    /** The other direction: a reader that was never updated must still understand new messages. */
    @Test
    void oldReadersFindEverythingTheyNeed() {
        String sent = json.writeValueAsString(new PriceChanged("LATTE", 3, "USD"));

        assertThat(json.readTree(sent).propertyNames()).contains("drink", "price");
    }
    // #endregion versions
}
