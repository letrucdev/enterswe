package com.example.cafe.examples.firstcontract;

import java.util.Locale;

/** What is left when services wait for each other. */
public class Uptime {

    private static final int MINUTES_PER_MONTH = 30 * 24 * 60;

    // #region chain
    static double ofChain(double each, int services) {
        return Math.pow(each, services);
    }

    public static void main(String[] args) {
        for (int services : new int[] {1, 3, 10}) {
            double chain = ofChain(0.999, services);
            System.out.printf(Locale.ROOT, "%d service(s): %.1f%%, %.0f minutes down a month%n",
                    services, chain * 100, (1 - chain) * MINUTES_PER_MONTH);
        }
    }
    // #endregion chain
}
