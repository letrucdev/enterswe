package com.example.cafe.partner;

import com.example.cafe.partner.PickupChanged.State;
import java.time.Instant;
import java.util.Optional;

class PartnerTranslator {

    // #region translate
    private static final String PREFIX = "CAFE-";

    /** Empty when the change means nothing to the cafe. The name and the phone number of the rider stay outside. */
    Optional<PickupChanged> translate(PartnerPickup pickup) {
        State state = switch (pickup.statusCode()) {
            case 100 -> null;
            case 200, 210 -> State.ON_THE_WAY;
            case 300 -> State.ARRIVED;
            case 900, 910, 999 -> State.GIVEN_UP;
            default -> throw new IllegalArgumentException("Unknown status of the partner: " + pickup.statusCode());
        };
        if (state == null) {
            return Optional.empty();
        }
        if (!pickup.orderRef().startsWith(PREFIX)) {
            throw new IllegalArgumentException("Not an order of ours: " + pickup.orderRef());
        }
        long orderId = Long.parseLong(pickup.orderRef().substring(PREFIX.length()));
        return Optional.of(new PickupChanged(orderId, state, Instant.ofEpochSecond(pickup.etaEpochSeconds())));
    }
    // #endregion translate
}
