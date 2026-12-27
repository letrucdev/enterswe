package com.example.cafe.slo;

import java.util.List;

/**
 * The rule behind an alert on an error budget, small enough to play with.
 *
 * @param slo share of requests that must succeed, for example 0.995
 * @param factor how many times faster than allowed the budget may burn
 * @param longWindow minutes that show the problem is big enough
 * @param shortWindow minutes that show the problem is still there
 */
record BurnAlert(double slo, double factor, int longWindow, int shortWindow) {

    record Minute(long requests, long failed) {
    }

    // #region fires
    boolean fires(List<Minute> history) {
        return burnRate(history, longWindow) > factor && burnRate(history, shortWindow) > factor;
    }

    /** 1 means: at this speed the budget lasts exactly until the end of the period. */
    double burnRate(List<Minute> history, int window) {
        List<Minute> last = history.subList(Math.max(0, history.size() - window), history.size());
        long requests = last.stream().mapToLong(Minute::requests).sum();
        long failed = last.stream().mapToLong(Minute::failed).sum();
        return requests == 0 ? 0 : (double) failed / requests / (1 - slo);
    }
    // #endregion fires
}
