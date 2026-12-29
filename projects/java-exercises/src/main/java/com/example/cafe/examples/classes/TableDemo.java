package com.example.cafe.examples.classes;

public class TableDemo {

    // #region main
    public static void main(String[] args) {
        System.out.println(new PlainTable(5).equals(new PlainTable(5)));
        Table first = new Table(5);
        Table second = new Table(5);
        System.out.println(first == second);
        System.out.println(first.equals(second));
        System.out.println(first.hashCode() == second.hashCode());
        System.out.println(first);
    }
    // #endregion main
}
