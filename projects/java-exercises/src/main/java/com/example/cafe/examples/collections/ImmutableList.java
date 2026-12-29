package com.example.cafe.examples.collections;

import java.util.ArrayList;
import java.util.List;

public class ImmutableList {

    // #region main
    public static void main(String[] args) {
        List<String> draft = new ArrayList<>(List.of("latte"));
        List<String> copy = List.copyOf(draft);
        draft.add("trà");
        System.out.println(draft + " " + copy);
        copy.add("mocha");
    }
    // #endregion main
}
