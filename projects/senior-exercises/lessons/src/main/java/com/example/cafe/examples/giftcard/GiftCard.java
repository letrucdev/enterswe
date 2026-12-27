package com.example.cafe.examples.giftcard;

import com.example.cafe.examples.giftcard.CardEvent.Issued;
import com.example.cafe.examples.giftcard.CardEvent.Refunded;
import com.example.cafe.examples.giftcard.CardEvent.Spent;
import java.util.List;

/** The balance is not stored anywhere. It is what remains after all events. */
record GiftCard(long balance, int version) {

    // #region replay
    static GiftCard from(List<CardEvent> events) {
        GiftCard card = new GiftCard(0, 0);
        for (CardEvent event : events) {
            card = card.after(event);
        }
        return card;
    }

    private GiftCard after(CardEvent event) {
        long next = switch (event) {
            case Issued issued -> issued.amount();
            case Spent spent -> balance - spent.amount();
            case Refunded refunded -> balance + refunded.amount();
        };
        return new GiftCard(next, version + 1);
    }
    // #endregion replay

    // #region decide
    /** Decides, but changes nothing: the answer is a new event. */
    Spent spend(long amount, String receipt) {
        if (amount > balance) {
            throw new IllegalStateException("The card has only " + balance);
        }
        return new Spent(amount, receipt);
    }
    // #endregion decide
}
