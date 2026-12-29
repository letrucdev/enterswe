package com.example.cafe.examples.firstevents;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.examples.firstevents.CardHistory.Event;
import com.example.cafe.examples.firstevents.CardHistory.Loaded;
import com.example.cafe.examples.firstevents.CardHistory.Spent;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class FirstEventsTest {

    @Test
    void theReadModelAnswersWithoutCounting() {
        BestSellers cafe = new BestSellers();
        cafe.sell("Latte");
        cafe.sell("Peach tea");
        cafe.sell("Latte");

        assertThat(cafe.sold("Latte")).isEqualTo(2);
        assertThat(cafe.sold("Espresso")).isZero();
    }

    @Test
    void theBalanceComesFromTheHistory() {
        assertThat(CardHistory.balance(List.of(new Loaded(200_000), new Spent(45_000), new Spent(50_000))))
                .isEqualTo(105_000);
    }

    @Test
    void aProjectionCountsEachEventOnce() {
        List<Event> events = new ArrayList<>(List.of(new Loaded(200_000), new Spent(45_000)));
        SpendingReport report = new SpendingReport();

        assertThat(report.catchUp(events)).isEqualTo(45_000);
        assertThat(report.catchUp(events)).isEqualTo(45_000);
        events.add(new Spent(50_000));
        assertThat(report.catchUp(events)).isEqualTo(95_000);
    }
}
