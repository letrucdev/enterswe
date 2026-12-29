package com.example.cafe.examples.types;

public class TextBlockMenu {

    // #region main
    public static void main(String[] args) {
        String template = """
                Drink: %s
                Price: %d VND""";
        System.out.println(template.formatted("latte", 30_000));
    }
    // #endregion main
}
