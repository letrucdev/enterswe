package com.example.cafe.examples.classes;

public class TicketDemo {

    // #region main
    public static void main(String[] args) {
        Ticket first = new Ticket();
        Ticket second = new Ticket();
        System.out.println(first.number() + " " + second.number());
        System.out.println(Ticket.issued());
    }
    // #endregion main
}
