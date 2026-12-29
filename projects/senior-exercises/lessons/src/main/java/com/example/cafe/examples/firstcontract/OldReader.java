package com.example.cafe.examples.firstcontract;

import tools.jackson.databind.json.JsonMapper;

/** A receiver that nobody updated, and three messages of a newer sender. */
public class OldReader {

    // #region read
    record PriceTag(String drink, Long price) {
    }

    static PriceTag read(String message) {
        return JsonMapper.shared().readValue(message, PriceTag.class);
    }

    public static void main(String[] args) {
        System.out.println(read("{\"drink\": \"Latte\", \"price\": 45000}"));
        System.out.println(read("{\"drink\": \"Latte\", \"price\": 45000, \"size\": \"M\"}"));
        System.out.println(read("{\"drink\": \"Latte\", \"amount\": 45000}"));
    }
    // #endregion read
}
