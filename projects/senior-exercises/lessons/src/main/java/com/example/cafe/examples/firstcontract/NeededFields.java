package com.example.cafe.examples.firstcontract;

import java.util.Set;
import java.util.TreeSet;
import tools.jackson.databind.json.JsonMapper;

/** A consumer-driven contract without a library. */
public class NeededFields {

    record DrinkOrdered(String drink, int quantity, String customer) {
    }

    record Renamed(String drink, int count, String customer) {
    }

    // #region contract
    /** Written by the kitchen, which receives the message. */
    private static final Set<String> KITCHEN_NEEDS = Set.of("drink", "quantity");

    /** Called by the sender in every build. */
    static Set<String> missing(Object message) {
        Set<String> missing = new TreeSet<>(KITCHEN_NEEDS);
        missing.removeAll(JsonMapper.shared().valueToTree(message).propertyNames());
        return missing;
    }
    // #endregion contract

    // #region main
    public static void main(String[] args) {
        System.out.println(missing(new DrinkOrdered("Latte", 2, "An")));
        System.out.println(missing(new Renamed("Latte", 2, "An")));
    }
    // #endregion main
}
