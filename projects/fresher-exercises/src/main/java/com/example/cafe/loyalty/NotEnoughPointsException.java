package com.example.cafe.loyalty;

public class NotEnoughPointsException extends RuntimeException {

    public NotEnoughPointsException() {
        super("Không đủ điểm");
    }
}
