package com.example.cafe.examples.collections;

import java.util.HashMap;
import java.util.Map;

public class HashKeys {

    // #region main
    static class PlainKey {
        final int table;
        PlainKey(int table) { this.table = table; }
    }
    record Key(int table) {}

    public static void main(String[] args) {
        Map<PlainKey, String> plain = new HashMap<>();
        plain.put(new PlainKey(5), "latte");
        Map<Key, String> byRecord = new HashMap<>();
        byRecord.put(new Key(5), "latte");
        System.out.println(plain.get(new PlainKey(5)));
        System.out.println(byRecord.get(new Key(5)));
    }
    // #endregion main
}
