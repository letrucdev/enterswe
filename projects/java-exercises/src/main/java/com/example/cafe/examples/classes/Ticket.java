package com.example.cafe.examples.classes;

public class Ticket {

    // #region ticket
    private static int issued;

    private final int number;

    public Ticket() {
        issued++;
        number = issued;
    }

    public int number() {
        return number;
    }

    public static int issued() {
        return issued;
    }
    // #endregion ticket
}
