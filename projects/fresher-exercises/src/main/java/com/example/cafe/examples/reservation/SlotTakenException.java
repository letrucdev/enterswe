package com.example.cafe.examples.reservation;

public class SlotTakenException extends RuntimeException {

    public SlotTakenException() {
        super("This time slot is already booked");
    }
}
