package com.example.cafe.partner;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import com.example.cafe.partner.PartnerPickup.Rider;
import com.example.cafe.partner.PickupChanged.State;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PartnerTranslatorTest {

    private static final long ETA = 1_798_426_800;

    private final PartnerTranslator translator = new PartnerTranslator();

    // #region partner
    @ParameterizedTest
    @CsvSource({"200, ON_THE_WAY", "210, ON_THE_WAY", "300, ARRIVED", "900, GIVEN_UP", "910, GIVEN_UP", "999, GIVEN_UP"})
    void nineCodesOfThePartnerAreThreeStatesForUs(int code, State state) {
        assertThat(translator.translate(pickup("CAFE-42", code)))
                .contains(new PickupChanged(42, state, Instant.ofEpochSecond(ETA)));
    }

    @Test
    void searchingForARiderIsNoNewsForTheKitchen() {
        assertThat(translator.translate(pickup("CAFE-42", 100))).isEmpty();
    }

    @Test
    void whatNobodyUnderstandsIsRefused() {
        assertThatIllegalArgumentException().isThrownBy(() -> translator.translate(pickup("CAFE-42", 555)));
        assertThatIllegalArgumentException().isThrownBy(() -> translator.translate(pickup("PIZZA-1", 300)));
    }
    // #endregion partner

    private static PartnerPickup pickup(String order, int code) {
        return new PartnerPickup(order, code, new Rider("Tài xế A", "0900000000"), ETA);
    }
}
