package com.example.cafe.examples.checking;

public class SoldOutException extends RuntimeException {

    public SoldOutException(String drink) {
        super(drink + " is sold out");
    }
}
