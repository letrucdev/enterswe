package com.example.cafe.cardreport;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.giftcard.GiftCards;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class CardSpendingIT extends IntegrationTest {

    @Autowired
    private GiftCards cards;

    @Autowired
    private CardSpending spending;

    @BeforeEach
    void useCards() {
        cards.issue("G-1", 200_000);
        cards.issue("G-2", 100_000);
        cards.spend("G-1", 45_000, "R-1");
        cards.spend("G-2", 30_000, "R-2");
        cards.refund("G-1", 45_000, "R-1");
    }

    // #region once
    @Test
    void anEventCountsOnceEvenWithTwoServers() throws Exception {
        spending.catchUp();
        spending.startOver();

        together(List.of(spending::catchUp, spending::catchUp, spending::catchUp));

        assertThat(total()).isEqualTo(30_000);
        assertThat(spending.catchUp()).isZero();
    }

    @Test
    void theReportCanBeBuiltAgainFromTheHistory() {
        spending.catchUp();
        jdbc.sql("UPDATE card_spending SET amount = 1").update();

        spending.startOver();
        spending.catchUp();

        assertThat(total()).isEqualTo(30_000);
    }
    // #endregion once

    private long total() {
        return jdbc.sql("SELECT sum(amount) FROM card_spending").query(Long.class).single();
    }
}
