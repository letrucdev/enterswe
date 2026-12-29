package com.example.cafe.examples.percentile;

import java.util.Arrays;

class Percentiles {

    // #region percentiles
    public static void main(String[] args) {
        long[] millis = new long[100];
        Arrays.fill(millis, 10);
        millis[99] = 5000;

        System.out.println("Trung bình: " + Arrays.stream(millis).average().orElseThrow());
        System.out.println("p95: " + percentile(millis, 95));
        System.out.println("p100: " + percentile(millis, 100));
    }

    /** Sorted from fast to slow, the value that this share of the requests does not exceed. */
    static long percentile(long[] sorted, int percent) {
        return sorted[(int) Math.ceil(sorted.length * percent / 100.0) - 1];
    }
    // #endregion percentiles
}
