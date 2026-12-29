package com.example.cafe.member;

public class PhoneTakenException extends RuntimeException {

    public PhoneTakenException() {
        super("Phone number is already registered");
    }
}
