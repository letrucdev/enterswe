package com.example.cafe.loyalty;

public class NotEnoughPointsException extends RuntimeException {

    public NotEnoughPointsException() {
        super("Not enough points");
    }
}
