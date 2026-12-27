package com.example.cafe.slo;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.slo.BurnAlert.Minute;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class BurnAlertTest {

    private static final Minute FINE = new Minute(100, 0);
    private static final Minute DOWN = new Minute(100, 100);

    // #region alert
    /** SLO 99.5 %. 14.4 times too fast uses 2 % of the budget of 28 days within one hour. */
    private final BurnAlert page = new BurnAlert(0.995, 14.4, 60, 5);

    @Test
    void aFullOutageWakesSomebodyAfterFiveMinutes() {
        assertThat(page.fires(minutes(60, FINE, 4, DOWN))).isFalse();
        assertThat(page.fires(minutes(60, FINE, 5, DOWN))).isTrue();
    }

    @Test
    void aShortHiccupLetsPeopleSleep() {
        assertThat(page.fires(minutes(60, FINE, 1, DOWN))).isFalse();
    }

    @Test
    void theAlertEndsSoonAfterTheProblem() {
        assertThat(page.fires(minutes(20, DOWN, 5, FINE))).isFalse();
    }

    @Test
    void theAllowedErrorRateNeverWakesAnybody() {
        assertThat(page.fires(minutes(600, new Minute(1000, 5), 0, FINE))).isFalse();
    }
    // #endregion alert

    @Test
    void anOutageOfHalfAnHourUsesThisMuchOfTheBudget() {
        double budgetMinutes = 28 * 24 * 60 * 0.005;
        assertThat(30 / budgetMinutes).isBetween(0.14, 0.15);
    }

    private static List<Minute> minutes(int firstCount, Minute first, int thenCount, Minute then) {
        List<Minute> history = new ArrayList<>();
        for (int i = 0; i < firstCount; i++) {
            history.add(first);
        }
        for (int i = 0; i < thenCount; i++) {
            history.add(then);
        }
        return history;
    }
}
