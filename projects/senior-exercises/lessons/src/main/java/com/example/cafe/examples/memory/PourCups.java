package com.example.cafe.examples.memory;

import java.util.ArrayList;
import java.util.List;

/** Allocates 1 GB in total and keeps 2 MB of it. Start it with -Xmx64m and it still ends. */
public final class PourCups {

    private static final int CUP_BYTES = 100 * 1024;

    private PourCups() {
    }

    // #region pour
    public static void main(String[] args) {
        System.out.println("Kept " + pour(10_000).size() + " cups");
    }

    static List<byte[]> pour(int cups) {
        List<byte[]> kept = new ArrayList<>();
        for (int i = 0; i < cups; i++) {
            byte[] cup = new byte[CUP_BYTES];
            if (i % 500 == 0) {
                kept.add(cup);
            }
        }
        return kept;
    }
    // #endregion pour
}
