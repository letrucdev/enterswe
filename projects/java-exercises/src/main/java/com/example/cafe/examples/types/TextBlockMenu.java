package com.example.cafe.examples.types;

public class TextBlockMenu {

    // #region main
    public static void main(String[] args) {
        String template = """
                Món: %s
                Giá: %d đồng""";
        System.out.println(template.formatted("latte", 30_000));
    }
    // #endregion main
}
