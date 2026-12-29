package com.example.cafe.examples.menuboard;

public class RecordDemo {

    // #region main
    public static void main(String[] args) {
        Cup cup = new Cup("Peach tea", 45_000);
        System.out.println(cup);
        System.out.println(cup.price());
        System.out.println(cup.equals(new Cup("Peach tea", 45_000)));
    }
    // #endregion main
}
