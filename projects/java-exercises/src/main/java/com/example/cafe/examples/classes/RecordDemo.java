package com.example.cafe.examples.classes;

public class RecordDemo {

    // #region main
    record Seat(int table, int chair) {}

    public static void main(String[] args) {
        Seat first = new Seat(5, 1);
        System.out.println(first);
        System.out.println(first.equals(new Seat(5, 1)));
        System.out.println(first.table());
    }
    // #endregion main
}
