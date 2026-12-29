package com.example.cafe.examples.apidesign;

import java.util.HashMap;
import java.util.Map;

/** Idempotency in memory, to show the idea. It forgets on restart and is not safe for two threads. */
public class TopUpByHand {

    // #region main
    private long balance = 50_000;
    private final Map<String, Long> answers = new HashMap<>();

    long topUp(String key, long amount) {
        if (!answers.containsKey(key)) {
            balance += amount;
            answers.put(key, balance);
        }
        return answers.get(key);
    }

    public static void main(String[] args) {
        TopUpByHand card = new TopUpByHand();
        System.out.println(card.topUp("K1", 100_000));
        System.out.println(card.topUp("K1", 100_000)); // the client sends it again
        System.out.println(card.topUp("K2", 100_000)); // a new top-up
    }
    // #endregion main
}
