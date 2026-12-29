package com.example.cafe.examples.budget;

import java.time.Duration;

/** What an SLO allows, in numbers. */
public final class ErrorBudget {

    private ErrorBudget() {
    }

    // #region budget
    /** How long the service may be completely down in this period. */
    static Duration of(double slo, Duration period) {
        return Duration.ofMinutes(Math.round(period.toMinutes() * (1 - slo)));
    }
    // #endregion budget

    // #region burn
    /** How many times faster than allowed the budget is used. */
    static double burnRate(double slo, long requests, long failed) {
        double errorRatio = (double) failed / requests;
        return errorRatio / (1 - slo);
    }
    // #endregion burn

    // #region main
    public static void main(String[] args) {
        System.out.println(of(0.999, Duration.ofDays(28)).toMinutes() + " minutes");
        System.out.printf("%.1f%n", burnRate(0.999, 10_000, 10));
        System.out.printf("%.1f%n", burnRate(0.999, 10_000, 200));
    }
    // #endregion main
}
