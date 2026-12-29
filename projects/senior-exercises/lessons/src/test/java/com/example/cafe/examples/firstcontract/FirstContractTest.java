package com.example.cafe.examples.firstcontract;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import com.example.cafe.examples.firstcontract.NeededFields.DrinkOrdered;
import com.example.cafe.examples.firstcontract.NeededFields.Renamed;
import com.example.cafe.examples.firstcontract.OldReader.PriceTag;
import org.junit.jupiter.api.Test;

class FirstContractTest {

    @Test
    void threeServicesInAChainAreLessReliableThanOne() {
        assertThat(Uptime.ofChain(0.999, 3)).isCloseTo(0.997, within(0.0001));
    }

    @Test
    void aNewFieldIsHarmlessAndARenamedOneIsLost() {
        assertThat(OldReader.read("{\"drink\": \"Latte\", \"price\": 45000, \"size\": \"M\"}"))
                .isEqualTo(new PriceTag("Latte", 45_000L));
        assertThat(OldReader.read("{\"drink\": \"Latte\", \"amount\": 45000}"))
                .isEqualTo(new PriceTag("Latte", null));
    }

    @Test
    void theSenderSeesWhatTheKitchenWouldMiss() {
        assertThat(NeededFields.missing(new DrinkOrdered("Latte", 2, "An"))).isEmpty();
        assertThat(NeededFields.missing(new Renamed("Latte", 2, "An"))).containsExactly("quantity");
    }
}
