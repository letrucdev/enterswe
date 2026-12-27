package com.example.cafe.examples.reservation;

public class SlotTakenException extends RuntimeException {

    public SlotTakenException() {
        super("Khung giờ này đã có người đặt");
    }
}
