package com.example.cafe.examples.apidesign;

import tools.jackson.databind.json.JsonMapper;

/** A client that was written when a drink had only a name and a price. */
public class OldClient {

    record Drink(String name, Long price) {
    }

    // #region main
    public static void main(String[] args) {
        JsonMapper json = JsonMapper.builder().build();
        String added = "{\"name\": \"Latte\", \"price\": 45000, \"size\": \"L\"}";
        String renamed = "{\"name\": \"Latte\", \"cost\": 45000}";

        System.out.println(json.readValue(added, Drink.class));
        System.out.println(json.readValue(renamed, Drink.class));
    }
    // #endregion main
}
