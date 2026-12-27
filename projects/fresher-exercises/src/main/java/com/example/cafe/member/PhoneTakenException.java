package com.example.cafe.member;

public class PhoneTakenException extends RuntimeException {

    public PhoneTakenException() {
        super("Số điện thoại đã được đăng ký");
    }
}
