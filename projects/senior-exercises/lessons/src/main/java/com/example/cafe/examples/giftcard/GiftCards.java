package com.example.cafe.examples.giftcard;

import com.example.cafe.examples.giftcard.CardEvent.Issued;
import com.example.cafe.examples.giftcard.CardEvent.Refunded;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

@Service
public class GiftCards {

    private static final int ATTEMPTS = 10;

    private final CardEvents events;

    GiftCards(CardEvents events) {
        this.events = events;
    }

    public void issue(String card, long amount) {
        events.append(card, 0, new Issued(amount));
    }

    // #region spend
    public void spend(String card, long amount, String receipt) {
        for (int attempt = 1; ; attempt++) {
            GiftCard current = GiftCard.from(events.of(card));
            try {
                events.append(card, current.version(), current.spend(amount, receipt));
                return;
            } catch (DuplicateKeyException ex) {
                // Somebody else used the card in the meantime. Decide again with the new balance.
                if (attempt == ATTEMPTS) {
                    throw ex;
                }
            }
        }
    }
    // #endregion spend

    public void refund(String card, long amount, String receipt) {
        events.append(card, GiftCard.from(events.of(card)).version(), new Refunded(amount, receipt));
    }

    public long balance(String card) {
        return GiftCard.from(events.of(card)).balance();
    }
}
